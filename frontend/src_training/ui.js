export const s = {
  h1: { fontSize: 22, fontWeight: 700, margin: '0 0 14px', color: '#0f172a' },
  row: { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' },
  card: { background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12, padding: 18, marginBottom: 16 },
  input: { padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13.5, background: '#fff', width: '100%', boxSizing: 'border-box' },
  filter: { padding: '8px 10px', border: '1px solid #cbd5e1', borderRadius: 8, fontSize: 13.5, background: '#fff' },
  label: { display: 'block', fontSize: 12.5, fontWeight: 600, color: '#334155', marginBottom: 4 },
  btn: (bg = '#2563eb') => ({ background: bg, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', fontSize: 13.5, fontWeight: 600, cursor: 'pointer' }),
  small: (bg = '#2563eb') => ({ background: bg, color: '#fff', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12.5, fontWeight: 600, cursor: 'pointer' }),
  th: { textAlign: 'left', padding: '10px 12px', background: '#f8fafc', color: '#64748b', fontSize: 12, textTransform: 'uppercase', borderBottom: '1px solid #e2e8f0', whiteSpace: 'nowrap' },
  td: { padding: '10px 12px', borderBottom: '1px solid #f1f5f9', fontSize: 13.5, verticalAlign: 'top' },
  error: { background: '#fef2f2', color: '#b91c1c', border: '1px solid #fecaca', padding: '8px 12px', borderRadius: 8, marginBottom: 10, fontSize: 13.5 },
  muted: { color: '#64748b', fontSize: 12.5 },
  grid2: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 },
};

const COLORS = {
  paid: ['#dcfce7', '#166534'], pending: ['#fef3c7', '#92400e'], failed: ['#fee2e2', '#991b1b'],
  refund_pending: ['#e0e7ff', '#3730a3'], refunded: ['#f1f5f9', '#475569'], open: ['#dcfce7', '#166534'], closed: ['#f1f5f9', '#475569'],
};
export const badge = (status) => {
  const [bg, fg] = COLORS[status] || ['#f1f5f9', '#475569'];
  return { background: bg, color: fg, padding: '2px 10px', borderRadius: 99, fontSize: 12, fontWeight: 600, textTransform: 'capitalize', whiteSpace: 'nowrap' };
};

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-');
export const fmtDateTime = (d) => (d ? new Date(d).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '-');
export const inr = (n) => `₹${Number(n || 0).toLocaleString('en-IN')}`;