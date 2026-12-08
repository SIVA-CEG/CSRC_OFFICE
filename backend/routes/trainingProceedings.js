const router = require('express').Router();
const pool = require('../db/trainingPool');
const cfg = require('../config/proceedingConfig');
const { compute, validate, suggest } = require('../utils/proceedingCalc');
const makePdf = require('../utils/proceedingPdf');

const ah = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((e) => (e.status ? res.status(e.status).json({ message: e.message }) : next(e)));

const canEdit = (req, res, next) =>
  cfg.EDIT_ROLES.includes(req.admin.role)
    ? next()
    : res.status(403).json({ message: 'Only the assistant can create or change proceedings' });

/* dropdown options + whether this user may edit */
router.get('/config', ah(async (req, res) => {
  res.json({
    canEdit: cfg.EDIT_ROLES.includes(req.admin.role),
    fundTypes: cfg.FUND_TYPES,
    programmeKinds: cfg.PROGRAMME_KINDS,
    gstRates: cfg.GST_RATES,
    codePresets: cfg.CODE_PRESETS,
    defaultRefs: cfg.DEFAULT_REFS,
  }); 
}));

/* live numbers + draft paragraphs while the form is being filled */
router.post('/preview', canEdit, ah(async (req, res) => {
  const c = compute(req.body);
  res.json({ computed: c, suggest: suggest(req.body, c) });
}));

/* pre-fill from a portal training (paid registrations) */
router.get('/pull-training/:id(\\d+)', canEdit, ah(async (req, res) => {
  const t = (await pool.query(
    'SELECT id, title, coordinator, start_date, end_date FROM trainings WHERE id=$1', [req.params.id])).rows[0];
  if (!t) return res.status(404).json({ message: 'Training not found' });
  const s = (await pool.query(
    `SELECT COUNT(*)::int AS paid, COALESCE(SUM(amount),0) AS amount
     FROM training_registrations WHERE training_id=$1 AND status='paid'`, [req.params.id])).rows[0];
  res.json({ ...t, paid_count: s.paid, paid_amount: Number(s.amount) });
}));

/* list (everyone) */
/* list: ?status=draft | completed (everyone can read) */
router.get('/', ah(async (req, res) => {
  const st = ['draft', 'completed'].includes(req.query.status) ? req.query.status : null;
  const { rows } = await pool.query(
    `SELECT id, serial_no, proceeding_year, to_char(proceeding_date,'YYYY-MM-DD') AS proceeding_date,
            title, sanction_amount, status, created_by_name, updated_by_name, updated_at,
            to_char(completed_at AT TIME ZONE 'Asia/Kolkata','YYYY-MM-DD') AS completed_on, completed_by_name,
            payload->>'programme_kind' AS programme_kind, payload->>'fund_type' AS fund_type,
            payload->>'org_short' AS org_short, payload->>'dept_label' AS dept_label,
            payload->>'coordinator_line' AS coordinator_line, payload->>'payee_name' AS payee_name,
            payload->>'reg_volume' AS reg_volume, payload->>'reg_sl_no' AS reg_sl_no, payload->>'reg_page' AS reg_page,
            (computed->>'available')::numeric AS available, (computed->>'gst')::numeric AS gst,
            (computed->>'oh_total')::numeric AS oh_total, (computed->>'coordinator')::numeric AS coordinator_fee
     FROM training_proceedings
     WHERE ($1::text IS NULL OR status = $1)
     ORDER BY proceeding_date DESC, id DESC`, [st]);
  res.json(rows);
}));



router.get('/:id(\\d+)', ah(async (req, res) => {
  const { rows } = await pool.query(
    `SELECT id, serial_no, proceeding_year, to_char(proceeding_date,'YYYY-MM-DD') AS proceeding_date,
            title, sanction_amount, payload, computed FROM training_proceedings WHERE id=$1`, [req.params.id]);
  if (!rows[0]) return res.status(404).json({ message: 'Proceeding not found' });
  res.json(rows[0]);
}));

router.get('/:id(\\d+)/pdf', ah(async (req, res) => {
  const row = (await pool.query(
    'SELECT serial_no, proceeding_year, payload, computed FROM training_proceedings WHERE id=$1', [req.params.id])).rows[0];
  if (!row) return res.status(404).json({ message: 'Proceeding not found' });
  const safe = `Proceedings-${row.serial_no}-${row.proceeding_year}`.replace(/[^\w.-]/g, '_');
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${safe}.pdf"`);
  makePdf(row).pipe(res);
}));

/* create / update / delete (assistant only) */
const dupMsg = (p) => `Proceeding No. ${p.serial_no}/CSRC/Training/${p.proceeding_date.slice(0, 4)} already exists`;

router.post('/', canEdit, ah(async (req, res) => {
  const p = req.body;
  validate(p);
  const c = compute(p);
  try {
    const { rows } = await pool.query(
      `INSERT INTO training_proceedings
         (serial_no, proceeding_year, proceeding_date, training_id, title, sanction_amount, payload, computed,
          created_by, created_by_name, updated_by_name)
       VALUES ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$10) RETURNING id`,
      [String(p.serial_no).trim(), Number(p.proceeding_date.slice(0, 4)), p.proceeding_date,
        p.training_id ? Number(p.training_id) : null, p.programme_title.trim(), c.sanction_amount,
        JSON.stringify(p), JSON.stringify(c), req.admin.id, req.admin.name]);
    res.status(201).json(rows[0]);
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ message: dupMsg(p) });
    throw e;
  }
}));


router.post('/:id(\\d+)/complete', canEdit, ah(async (req, res) => {
  const r = await pool.query(
    `UPDATE training_proceedings SET status='completed', completed_at=now(), completed_by_name=$1
     WHERE id=$2 AND status='draft' RETURNING id`, [req.admin.name, req.params.id]);
  if (!r.rowCount) return res.status(400).json({ message: 'Proceeding not found or already completed' });
  res.json({ ok: true });
}));

router.put('/:id(\\d+)', canEdit, ah(async (req, res) => {
  const p = req.body;
  validate(p);
  const c = compute(p);
  try {
    const r = await pool.query(
      `UPDATE training_proceedings SET serial_no=$1, proceeding_year=$2, proceeding_date=$3, training_id=$4,
         title=$5, sanction_amount=$6, payload=$7::jsonb, computed=$8::jsonb, updated_by_name=$9, updated_at=now()
       WHERE id=$10 AND status='draft' RETURNING id`,
      [String(p.serial_no).trim(), Number(p.proceeding_date.slice(0, 4)), p.proceeding_date,
        p.training_id ? Number(p.training_id) : null, p.programme_title.trim(), c.sanction_amount,
        JSON.stringify(p), JSON.stringify(c), req.admin.name, req.params.id]);
    if (!r.rowCount) return res.status(400).json({ message: 'Proceeding not found, or already completed and locked' });
    res.json({ ok: true });
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ message: dupMsg(p) });
    throw e;
  }
}));

router.delete('/:id(\\d+)', canEdit, ah(async (req, res) => {
  const r = await pool.query(`DELETE FROM training_proceedings WHERE id=$1 AND status='draft'`, [req.params.id]);
  if (!r.rowCount) return res.status(400).json({ message: 'Not found, or already completed and locked' });
  res.json({ ok: true });
}));

module.exports = router;