const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const pool = require("../db/db");
const { requireRole } = require("../middleware/roleGuard");

const uploadDir = path.join(__dirname, "..", "uploads", "revenue-expenditure");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) =>
    cb(null, `${Date.now()}-${file.fieldname}-${file.originalname}`),
});
const upload = multer({ storage });

// ── Vehicles (logistics master data) ────────────────────────────
router.get("/vehicles", requireRole("assistant", "superintendent", "deputy_director", "director"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM revenue_logistics_vehicles ORDER BY vehicle_number ASC`,
    );
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch vehicles" });
  }
});

router.post("/vehicles", requireRole("assistant"), async (req, res) => {
  try {
    const { vehicleNumber, makeModel, type, fuelType, registeredOwner, remarks, addedBy } =
      req.body;
    if (!vehicleNumber) {
      return res.status(400).json({ error: "vehicleNumber is required" });
    }
    const result = await pool.query(
      `INSERT INTO revenue_logistics_vehicles
         (vehicle_number, make_model, type, fuel_type, registered_owner, remarks, added_by)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [vehicleNumber, makeModel, type, fuelType || "Diesel", registeredOwner, remarks, addedBy || "Assistant"],
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to add vehicle" });
  }
});

router.get("/vehicles/:id", requireRole("assistant", "superintendent", "deputy_director", "director"), async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM revenue_logistics_vehicles WHERE id = $1`,
      [req.params.id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Vehicle not found" });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch vehicle" });
  }
});

// ── Generic entries — one engine for all 5 registers ────────────
// GET /entries?category=non_consumables
// GET /entries?category=logistics&vehicleId=3
router.get("/entries", requireRole("assistant", "superintendent", "deputy_director", "director"), async (req, res) => {
  try {
    const { category, vehicleId } = req.query;
    let query = `SELECT * FROM revenue_expenditure_entries WHERE 1=1`;
    const values = [];
    let idx = 1;

    if (category) {
      query += ` AND category = $${idx++}`;
      values.push(category);
    }
    if (vehicleId) {
      query += ` AND vehicle_id = $${idx++}`;
      values.push(vehicleId);
    }
    query += ` ORDER BY created_at DESC`;

    const result = await pool.query(query, values);
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch entries" });
  }
});

router.get("/entries/:id", requireRole("assistant", "superintendent", "deputy_director", "director"), async (req, res) => {
  try {
    const { id } = req.params;
    const [entryRes, histRes] = await Promise.all([
      pool.query(`SELECT * FROM revenue_expenditure_entries WHERE id = $1`, [id]),
      pool.query(
        `SELECT * FROM revenue_expenditure_history WHERE entry_id = $1 ORDER BY created_at ASC`,
        [id],
      ),
    ]);
    if (entryRes.rows.length === 0) {
      return res.status(404).json({ error: "Entry not found" });
    }
    res.json({ ...entryRes.rows[0], history: histRes.rows });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch entry" });
  }
});

// Counts — { all, registered, pending, rejected } (pending/rejected always 0
// under the current "applied immediately" model, kept for frontend parity)
router.get("/counts", requireRole("assistant", "superintendent", "deputy_director", "director"), async (req, res) => {
  try {
    const { category, vehicleId } = req.query;
    let query = `SELECT COUNT(*) AS all_count FROM revenue_expenditure_entries WHERE 1=1`;
    const values = [];
    let idx = 1;
    if (category) {
      query += ` AND category = $${idx++}`;
      values.push(category);
    }
    if (vehicleId) {
      query += ` AND vehicle_id = $${idx++}`;
      values.push(vehicleId);
    }
    const result = await pool.query(query, values);
    const all = Number(result.rows[0].all_count);
    res.json({ all, registered: all, pending: 0, rejected: 0 });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch counts" });
  }
});

// ── Submit a new entry — assistant only, registered immediately ──
// multipart: category, vehicleId?, data (JSON string), createdBy
// files: any number under field name "documents"
router.post("/entries", upload.array("documents"), requireRole("assistant"), async (req, res) => {
  const client = await pool.connect();
  try {
    const { category, vehicleId, data, createdBy } = req.body;
    if (!category) {
      return res.status(400).json({ error: "category is required" });
    }

    const parsedData = data ? JSON.parse(data) : {};
    const files = req.files || [];
    const documents = files.map((f) => ({
      name: f.originalname,
      size: f.size,
      type: f.mimetype,
      path: `/uploads/revenue-expenditure/${path.basename(f.path)}`,
    }));

    await client.query("BEGIN");

    const slNoRes = await client.query(
      category === "logistics" && vehicleId
        ? `SELECT COUNT(*) AS n FROM revenue_expenditure_entries WHERE category = $1 AND vehicle_id = $2`
        : `SELECT COUNT(*) AS n FROM revenue_expenditure_entries WHERE category = $1`,
      category === "logistics" && vehicleId ? [category, vehicleId] : [category],
    );
    const slNo = Number(slNoRes.rows[0].n) + 1;

    const entryRes = await client.query(
      `INSERT INTO revenue_expenditure_entries
         (category, vehicle_id, sl_no, data, documents, item_status, created_by)
       VALUES ($1,$2,$3,$4,$5,'working',$6) RETURNING *`,
      [
        category,
        category === "logistics" ? vehicleId || null : null,
        slNo,
        parsedData,
        JSON.stringify(documents),
        createdBy || "Assistant",
      ],
    );
    const entryId = entryRes.rows[0].id;

    await client.query(
      `INSERT INTO revenue_expenditure_history (entry_id, role, name, action, remarks)
       VALUES ($1,'assistant',$2,'submitted','Submitted and registered by Assistant')`,
      [entryId, createdBy || "Assistant"],
    );

    await client.query("COMMIT");
    res.status(201).json(entryRes.rows[0]);
  } catch (err) {
    await client.query("ROLLBACK");
    console.error(err);
    res.status(500).json({ error: "Failed to submit entry" });
  } finally {
    client.release();
  }
});

// ── Working ⇄ Defective condition change (non-consumables only) ──
// Applied immediately per your workflowCore.requestChange() behavior.
router.put("/entries/:id/item-status", requireRole("assistant"), async (req, res) => {
  try {
    const { id } = req.params;
    const { proposedValue, actorName, comment } = req.body;

    if (!["working", "defective"].includes(proposedValue)) {
      return res.status(400).json({ error: "proposedValue must be 'working' or 'defective'" });
    }

    const result = await pool.query(
      `UPDATE revenue_expenditure_entries SET item_status = $1 WHERE id = $2 RETURNING *`,
      [proposedValue, id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Entry not found" });
    }

    await pool.query(
      `INSERT INTO revenue_expenditure_history (entry_id, role, name, action, remarks)
       VALUES ($1,'assistant',$2,'change_applied',$3)`,
      [id, actorName || "Assistant", comment || `Condition updated to ${proposedValue}`],
    );

    res.json({ message: "Condition updated", entry: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to update condition" });
  }
});

// ── Buyback — marks an old non-consumable entry as replaced ────
router.put("/entries/:id/buyback", requireRole("assistant"), async (req, res) => {
  try {
    const { id } = req.params;
    const { newEntryId, actorName, comment } = req.body;

    const buyback = { newEntryId, date: new Date().toISOString(), by: actorName || "Assistant" };

    const result = await pool.query(
      `UPDATE revenue_expenditure_entries SET buyback = $1 WHERE id = $2 RETURNING *`,
      [buyback, id],
    );
    if (result.rows.length === 0) {
      return res.status(404).json({ error: "Entry not found" });
    }

    await pool.query(
      `INSERT INTO revenue_expenditure_history (entry_id, role, name, action, remarks)
       VALUES ($1,'assistant',$2,'buyback_replaced',$3)`,
      [id, actorName || "Assistant", comment || `Replaced via buyback — new item ${newEntryId}`],
    );

    res.json({ message: "Marked as replaced via buyback", entry: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to mark buyback" });
  }
});

module.exports = router;