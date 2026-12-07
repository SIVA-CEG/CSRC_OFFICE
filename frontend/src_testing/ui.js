export const day = (v) => {
  if (!v) return '—';
  const s = String(v).includes('T') ? new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date(v)) : String(v);
  return s.slice(0, 10).split('-').reverse().join('-');
};
export const today = () => new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Kolkata' }).format(new Date());
export const money = (v) => `₹${(Number(v) || 0).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;

const STATUS_COLOR = { pending: '#d97706', received: '#4f46e5', completed: '#16a34a', rejected: '#dc2626' };

export const s = {
  h1: { fontSize: 22, fontWeight: 800, color: '#1e1b3a', margin: '0 0 18px' },
  card: { background: 'rgba(255,255,255,0.85)', border: '1px solid rgba(148,163,184,0.2)', borderRadius: 16, padding: 18, marginBottom: 16, boxShadow: '0 8px 24px -16px rgba(30,27,58,0.25)', overflowX: 'auto' },
  h2: { fontSize: 14, fontWeight: 800, color: '#1e1b3a', margin: '0 0 12px' },
  table: { width: '100%', borderCollapse: 'collapse', fontSize: 13 },
  th: { textAlign: 'left', padding: '8px 10px', fontSize: 11, textTransform: 'uppercase', color: '#64748b', borderBottom: '1px solid #e2e8f0' },
  td: { padding: '9px 10px', borderBottom: '1px solid #f1f5f9', color: '#334155', verticalAlign: 'top' },
  btn: (color = '#4f46e5') => ({ background: color, color: '#fff', border: 'none', borderRadius: 9, padding: '8px 14px', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }),
  input: { fontSize: 13, padding: '8px 12px', borderRadius: 9, border: '1px solid #d1d5db', background: '#fff' },
  row: { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' },
  error: { color: '#dc2626', fontSize: 13, fontWeight: 600, margin: '8px 0' },
  badge: (status) => ({ color: STATUS_COLOR[status] || '#64748b', background: `${STATUS_COLOR[status] || '#64748b'}18`, borderRadius: 999, padding: '3px 10px', fontSize: 11, fontWeight: 800, textTransform: 'uppercase' }),
};
