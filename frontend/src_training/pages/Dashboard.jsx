import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { s, inr, fmtDate, badge } from '../ui';

const Stat = ({ label, value, color = '#0f172a' }) => (
  <div style={{ ...s.card, marginBottom: 0, flex: '1 1 170px' }}>
    <div style={s.muted}>{label}</div>
    <div style={{ fontSize: 26, fontWeight: 700, color }}>{value}</div>
  </div>
);

export default function Dashboard() {
  const [d, setD] = useState(null);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/dashboard').then((r) => setD(r.data)).catch((e) => setErr(errMsg(e))); }, []);

  if (err) return <div style={s.error}>{err}</div>;
  if (!d) return 'Loading…';
  const t = d.totals;

  return (
    <>
      <h1 style={s.h1}>Training dashboard</h1>
      <div style={{ ...s.row, marginBottom: 16, alignItems: 'stretch' }}>
        <Stat label="Open trainings" value={t.open_trainings} />
        <Stat label="Registered clients" value={t.clients} />
        <Stat label="Paid registrations" value={t.paid} color="#16a34a" />
        <Stat label="Pending payments" value={t.pending} color="#d97706" />
        <Stat label="Refunds to process" value={t.refund_pending} color="#4338ca" />
        <Stat label="Revenue collected" value={inr(t.revenue)} color="#2563eb" />
      </div>

      <div style={{ ...s.card, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            {['Training', 'Starts', 'Fee', 'Seats', 'Paid', 'Revenue', 'Status'].map((h) => <th key={h} style={s.th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {d.perTraining.length === 0 && <tr><td style={s.td} colSpan={7}>No trainings yet.</td></tr>}
            {d.perTraining.map((r) => (
              <tr key={r.id}>
                <td style={s.td}><b>{r.title}</b></td>
                <td style={s.td}>{fmtDate(r.start_date)}</td>
                <td style={s.td}>{inr(r.fee)}</td>
                <td style={s.td}>{r.seats_taken} / {r.seats_total}</td>
                <td style={s.td}>{r.paid}</td>
                <td style={s.td}>{inr(r.revenue)}</td>
                <td style={s.td}><span style={badge(r.status)}>{r.status}</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}