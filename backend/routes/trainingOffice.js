const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db/trainingPool');
const auth = require('../middleware/trainingAuth');

const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);

const T_COLS = `t.id, t.title, t.category, t.description, t.objectives, t.eligibility, t.mode, t.venue,
  t.coordinator, to_char(t.start_date,'YYYY-MM-DD') AS start_date, to_char(t.end_date,'YYYY-MM-DD') AS end_date,
  t.duration_text, t.fee, t.seats_total, t.seats_taken, t.status`;

/* ───────── LOGIN ───────── */
const TRAINING_ROLES = ['admin', 'training', 'assistant', 'superintendent', 'director'];

router.post('/login', ah(async (req, res) => {
  const { username, password } = req.body;
  const { rows } = await pool.query(
    'SELECT id, name, username, password_hash, role FROM public.admin_users WHERE username=$1', [username || '']);
  const u = rows[0];
  if (!u || !TRAINING_ROLES.includes(u.role) || !(await bcrypt.compare(password || '', u.password_hash)))
    return res.status(401).json({ message: 'Invalid username or password' });
  const token = jwt.sign({ id: u.id, name: u.name, role: u.role, scope: 'training-office' },
    process.env.TRAINING_OFFICE_JWT_SECRET, { expiresIn: '12h' });
  res.json({ token, user: { id: u.id, name: u.name, username: u.username, role: u.role } });
}));

router.use(auth);
router.use('/proceedings', require('./trainingProceedings'));

/* ───────── DASHBOARD ───────── */
router.get('/dashboard', ah(async (_req, res) => {
  const totals = (await pool.query(`
    SELECT
      (SELECT COUNT(*) FROM trainings)::int                                             AS total_trainings,
      (SELECT COUNT(*) FROM trainings WHERE status='open' AND end_date >= CURRENT_DATE)::int AS open_trainings,
      (SELECT COUNT(*) FROM training_clients)::int                                      AS clients,
      (SELECT COUNT(*) FROM training_registrations WHERE status='paid')::int            AS paid,
      (SELECT COUNT(*) FROM training_registrations WHERE status='pending')::int         AS pending,
      (SELECT COUNT(*) FROM training_registrations WHERE status='refund_pending')::int  AS refund_pending,
      (SELECT COALESCE(SUM(amount),0) FROM training_registrations WHERE status='paid')  AS revenue`)).rows[0];

  const perTraining = (await pool.query(`
    SELECT t.id, t.title, to_char(t.start_date,'YYYY-MM-DD') AS start_date, t.fee, t.seats_total, t.seats_taken, t.status,
           COUNT(r.id) FILTER (WHERE r.status='paid')::int AS paid,
           COALESCE(SUM(r.amount) FILTER (WHERE r.status='paid'),0) AS revenue
    FROM trainings t LEFT JOIN training_registrations r ON r.training_id = t.id
    GROUP BY t.id ORDER BY t.start_date DESC`)).rows;

  res.json({ totals, perTraining });
}));

/* ───────── TRAININGS ───────── */
function clean(b) {
  return {
    title: (b.title || '').trim(),
    category: b.category || null,
    description: b.description || null,
    objectives: b.objectives || null,
    eligibility: b.eligibility || null,
    mode: b.mode || 'Offline',
    venue: b.venue || null,
    coordinator: b.coordinator || null,
    start_date: b.start_date,
    end_date: b.end_date,
    duration_text: b.duration_text || null,
    fee: Number(b.fee) || 0,
    seats_total: parseInt(b.seats_total, 10) || 0,
  };
}
function validate(d) {
  if (!d.title) return 'Title is required';
  if (!d.start_date || !d.end_date) return 'Start and end dates are required';
  if (d.end_date < d.start_date) return 'End date cannot be before start date';
  if (d.fee < 0) return 'Fee cannot be negative';
  if (d.seats_total < 1) return 'Seats must be at least 1';
  return null;
}
const VALS = (d) => [d.title, d.category, d.description, d.objectives, d.eligibility, d.mode, d.venue,
  d.coordinator, d.start_date, d.end_date, d.duration_text, d.fee, d.seats_total];

router.get('/trainings', ah(async (_req, res) => {
  const { rows } = await pool.query(`
    SELECT ${T_COLS},
      (SELECT COUNT(*) FROM training_registrations r WHERE r.training_id = t.id)::int AS reg_count
    FROM trainings t ORDER BY t.start_date DESC`);
  res.json(rows);
}));

router.post('/trainings', ah(async (req, res) => {
  const d = clean(req.body);
  const bad = validate(d);
  if (bad) return res.status(400).json({ message: bad });
  const { rows } = await pool.query(
    `INSERT INTO trainings (title,category,description,objectives,eligibility,mode,venue,coordinator,start_date,end_date,duration_text,fee,seats_total)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING id`, VALS(d));
  res.status(201).json(rows[0]);
}));

router.put('/trainings/:id', ah(async (req, res) => {
  const d = clean(req.body);
  const bad = validate(d);
  if (bad) return res.status(400).json({ message: bad });
  const cur = (await pool.query('SELECT seats_taken FROM trainings WHERE id=$1', [req.params.id])).rows[0];
  if (!cur) return res.status(404).json({ message: 'Training not found' });
  if (d.seats_total < cur.seats_taken)
    return res.status(400).json({ message: `Seats cannot be less than already booked (${cur.seats_taken})` });
  await pool.query(
    `UPDATE trainings SET title=$1,category=$2,description=$3,objectives=$4,eligibility=$5,mode=$6,venue=$7,
       coordinator=$8,start_date=$9,end_date=$10,duration_text=$11,fee=$12,seats_total=$13 WHERE id=$14`,
    [...VALS(d), req.params.id]);
  res.json({ ok: true });
}));

router.patch('/trainings/:id/status', ah(async (req, res) => {
  if (!['open', 'closed'].includes(req.body.status)) return res.status(400).json({ message: 'Invalid status' });
  await pool.query('UPDATE trainings SET status=$1 WHERE id=$2', [req.body.status, req.params.id]);
  res.json({ ok: true });
}));

router.delete('/trainings/:id', ah(async (req, res) => {
  const n = (await pool.query('SELECT COUNT(*)::int AS n FROM training_registrations WHERE training_id=$1', [req.params.id])).rows[0].n;
  if (n > 0) return res.status(400).json({ message: 'Registrations exist for this training. Close it instead of deleting.' });
  await pool.query('DELETE FROM trainings WHERE id=$1', [req.params.id]);
  res.json({ ok: true });
}));

/* ───────── REGISTRATIONS ───────── */
const R_SELECT = `
  SELECT r.id, r.reg_no, r.status, r.amount, r.txn_ref, r.bank_ref, r.receipt_no, r.ticket_no,
         r.paid_at, r.attended, r.refund_ref, r.refunded_at, r.created_at,
         t.id AS training_id, t.title,
         c.name, c.email, c.phone, c.organization, c.designation
  FROM training_registrations r
  JOIN trainings t ON t.id = r.training_id
  JOIN training_clients c ON c.id = r.client_id`;

function regFilter(q) {
  const w = [], p = [];
  if (q.training_id) { p.push(q.training_id); w.push(`r.training_id=$${p.length}`); }
  if (q.status) { p.push(q.status); w.push(`r.status=$${p.length}`); }
  if (q.q) {
    p.push(`%${q.q}%`);
    const n = p.length;
    w.push(`(c.name ILIKE $${n} OR c.email ILIKE $${n} OR c.phone ILIKE $${n} OR r.reg_no ILIKE $${n} OR r.ticket_no ILIKE $${n})`);
  }
  return { where: w.length ? 'WHERE ' + w.join(' AND ') : '', p };
}

router.get('/registrations', ah(async (req, res) => {
  const { where, p } = regFilter(req.query);
  const { rows } = await pool.query(`${R_SELECT} ${where} ORDER BY r.created_at DESC LIMIT 1000`, p);
  res.json(rows);
}));

const csv = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;

router.get('/registrations/export.csv', ah(async (req, res) => {
  const { where, p } = regFilter(req.query);
  const { rows } = await pool.query(`${R_SELECT} ${where} ORDER BY r.created_at DESC`, p);
  const head = ['Reg No', 'Training', 'Name', 'Email', 'Phone', 'Organization', 'Designation', 'Amount', 'Status',
    'Receipt No', 'Ticket No', 'Txn Ref', 'Bank Ref', 'Paid On', 'Attended'];
  const lines = rows.map((r) => [r.reg_no, r.title, r.name, r.email, r.phone, r.organization, r.designation, r.amount,
    r.status, r.receipt_no, r.ticket_no, r.txn_ref, r.bank_ref, r.paid_at ? new Date(r.paid_at).toISOString() : '',
    r.attended ? 'Yes' : 'No'].map(csv).join(','));
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', 'attachment; filename="training-registrations.csv"');
  res.send([head.map(csv).join(','), ...lines].join('\n'));
}));

router.post('/registrations/:id/attendance', ah(async (req, res) => {
  const r = await pool.query(
    `UPDATE training_registrations SET attended=$1 WHERE id=$2 AND status='paid' RETURNING id`,
    [!!req.body.attended, req.params.id]);
  if (!r.rowCount) return res.status(400).json({ message: 'Only paid registrations can be marked' });
  res.json({ ok: true });
}));

router.post('/registrations/:id/refund', ah(async (req, res) => {
  const ref = (req.body.refund_ref || '').trim();
  if (!ref) return res.status(400).json({ message: 'Refund reference is required' });
  const r = await pool.query(
    `UPDATE training_registrations SET status='refunded', refund_ref=$1, refunded_at=now()
     WHERE id=$2 AND status='refund_pending' RETURNING id`, [ref, req.params.id]);
  if (!r.rowCount) return res.status(400).json({ message: 'Not a pending refund' });
  res.json({ ok: true });
}));

/* ───────── TICKET VERIFY ───────── */
router.get('/verify/:ticket', ah(async (req, res) => {
  const ticketNo = decodeURIComponent(req.params.ticket).split('|')[0].trim();   // QR holds "ticket|regno"
  const { rows } = await pool.query(`${R_SELECT} WHERE r.ticket_no=$1`, [ticketNo]);
  if (!rows[0]) return res.status(404).json({ message: 'Ticket not found' });
  const t = (await pool.query(
    `SELECT to_char(start_date,'YYYY-MM-DD') AS start_date, to_char(end_date,'YYYY-MM-DD') AS end_date, venue
     FROM trainings WHERE id=$1`, [rows[0].training_id])).rows[0];
  res.json({ ...rows[0], ...t });
}));

router.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ message: 'Server error' });
});

module.exports = router;