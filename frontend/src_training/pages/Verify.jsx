import { useState } from 'react';
import api, { errMsg } from '../api';
import { s, fmtDate, inr, badge } from '../ui';

export default function Verify() {
  const [code, setCode] = useState('');
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');

  const lookup = async (e) => {
    e?.preventDefault(); setErr(''); setR(null);
    try { setR((await api.get(`/verify/${encodeURIComponent(code.trim())}`)).data); }
    catch (x) { setErr(errMsg(x)); }
  };

  const mark = async () => {
    try { await api.post(`/registrations/${r.id}/attendance`, { attended: true }); lookup(); }
    catch (x) { setErr(errMsg(x)); }
  };

  const Row = ({ k, v }) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px dashed #e2e8f0' }}>
      <span style={s.muted}>{k}</span><b>{v || '-'}</b>
    </div>
  );

  return (
    <>
      <h1 style={s.h1}>Verify ticket</h1>
      <form style={{ ...s.row, marginBottom: 16 }} onSubmit={lookup}>
        <input style={{ ...s.filter, width: 320 }} autoFocus placeholder="Ticket no (e.g. TRG-TK-2027-00001) or scan QR"
          value={code} onChange={(e) => setCode(e.target.value)} />
        <button style={s.btn()}>Verify</button>
      </form>
      {err && <div style={s.error}>{err}</div>}

      {r && (
        <div style={{ ...s.card, maxWidth: 520 }}>
          <div style={{ ...s.row, justifyContent: 'space-between' }}>
            <h3 style={{ margin: 0 }}>{r.status === 'paid' ? '✅ Valid ticket' : '⚠️ Not valid'}</h3>
            <span style={badge(r.status)}>{r.status.replace('_', ' ')}</span>
          </div>
          <Row k="Participant" v={r.name} />
          <Row k="Organization" v={r.organization} />
          <Row k="Phone" v={r.phone} />
          <Row k="Training" v={r.title} />
          <Row k="Dates" v={`${fmtDate(r.start_date)} – ${fmtDate(r.end_date)}`} />
          <Row k="Venue" v={r.venue} />
          <Row k="Amount paid" v={inr(r.amount)} />
          <Row k="Ticket no" v={r.ticket_no} />
          <Row k="Attended" v={r.attended ? 'Yes' : 'No'} />
          {r.status === 'paid' && !r.attended && <button style={{ ...s.btn('#16a34a'), marginTop: 14, width: '100%' }} onClick={mark}>Mark attended</button>}
        </div>
      )}
    </>
  );
}