require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./db/trainingPool');

const ROLES = ['admin', 'training', 'assistant', 'superintendent', 'director'];

(async () => {
  const [, , username, password, name = 'Training Office', role = 'training'] = process.argv;
  if (!username || !password) {
    console.log('Usage: node createTrainingAdmin.js <username> <password> ["Name"] [role]');
    console.log('Roles:', ROLES.join(', '), '(default: training)');
    process.exit(1);
  }
  if (!ROLES.includes(role)) {
    console.log(`Invalid role "${role}". Use one of: ${ROLES.join(', ')}`);
    process.exit(1);
  }
  const ex = await pool.query('SELECT 1 FROM public.admin_users WHERE username=$1', [username]);
  if (ex.rowCount) { console.log('Username already exists'); process.exit(1); }
  const hash = await bcrypt.hash(password, 10);
  await pool.query(
    `INSERT INTO public.admin_users (name, username, password_hash, role) VALUES ($1,$2,$3,$4)`,
    [name, username, hash, role]);
  console.log(`Training user created: ${username} (${role})`);
  await pool.end();
})().catch((e) => { console.error(e); process.exit(1); });