import { useEffect, useState } from 'react';
import api, { download, errMsg } from '../api';
import { s, inr, fmtDateTime, badge } from '../ui';

export default function Registrations({ defaultStatus = '' }) {
  const [f, setF] = useState({ training_id: '', status: defaultStatus, q: '' });
  const [trainings, setTrainings] = useState([]);
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');

  const query = new URLSearchParams(Object.entries(f).filter(([, v]) => v)).toString();
  const load = () => api.get(`/registrations?${query}`).then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));

  useEffect(() => { api.get('/trainings').then((r) => setTrainings(r.data)).catch(() => {}); }, []);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { load(); }, [query]);

  const act = async (fn) => { try { setErr(''); await fn(); load(); } catch (e) { setErr(errMsg(e)); } };

  const refund = (r) => {
    const ref = window.prompt(`Refund reference / UTR for ${r.name}:`);
    if (ref === null) return;
    act(() => api.post(`/registrations/${r.id}/refund`, { refund_ref: ref }));
  };
  const attend = (r) => act(() => api.post(`/registrations/${r.id}/attendance`, { attended: !r.attended }));

  return (
    <>
      <h1 style={s.h1}>{defaultStatus === 'refund_pending' ? 'Refunds' : 'Registrations'}</h1>
      {err && <div style={s.error}>{err}</div>}

      <div style={{ ...s.row, marginBottom: 14 }}>
        <select style={s.filter} value={f.training_id} onChange={(e) => setF({ ...f, training_id: e.target.value })}>
          <option value="">All trainings</option>
          {trainings.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
        </select>
        <select style={s.filter} value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
          <option value="">All statuses</option>
          {['paid', 'pending', 'failed', 'refund_pending', 'refunded'].map((x) => <option key={x} value={x}>{x.replace('_', ' ')}</option>)}
        </select>
        <input style={{ ...s.filter, width: 240 }} placeholder="Search name, email, phone, ticket…" value={f.q}
          onChange={(e) => setF({ ...f, q: e.target.value })} />
        <button style={s.btn('#16a34a')} onClick={() => download(`/registrations/export.csv?${query}`, 'training-registrations.csv')}>Export CSV</button>
      </div>

      <div style={{ ...s.card, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            {['Participant', 'Training', 'Amount', 'Status', 'Payment', 'Ticket', 'Actions'].map((h) => <th key={h} style={s.th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td style={s.td} colSpan={7}>No records.</td></tr>}
            {rows.map((r) => (
              <tr key={r.id}>
                <td style={s.td}><b>{r.name}</b><br /><span style={s.muted}>{r.email} · {r.phone}</span><br /><span style={s.muted}>{r.organization}</span></td>
                <td style={s.td}>{r.title}<br /><span style={s.muted}>{r.reg_no}</span></td>
                <td style={s.td}>{inr(r.amount)}</td>
                <td style={s.td}><span style={badge(r.status)}>{r.status.replace('_', ' ')}</span></td>
                <td style={s.td}>
                  {r.txn_ref ? <>{r.txn_ref}<br /><span style={s.muted}>{r.bank_ref}</span><br /><span style={s.muted}>{fmtDateTime(r.paid_at)}</span></> : '-'}
                  {r.refund_ref && <><br /><span style={s.muted}>Refund: {r.refund_ref}</span></>}
                </td>
                <td style={s.td}>{r.ticket_no || '-'}{r.attended && <><br /><span style={badge('paid')}>attended</span></>}</td>
                <td style={s.td}>
                  {r.status === 'paid' && <button style={s.small(r.attended ? '#64748b' : '#16a34a')} onClick={() => attend(r)}>{r.attended ? 'Undo attendance' : 'Mark attended'}</button>}
                  {r.status === 'refund_pending' && <button style={s.small('#4338ca')} onClick={() => refund(r)}>Mark refunded</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}