import React, { useCallback, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { get, post, openFile } from '../api';
import { s, day, today, money } from '../ui';

const Table = ({ head, rows }) => (
  <table style={s.table}>
    <thead><tr>{head.map((h) => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
    <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, j) => <td key={j} style={s.td}>{c}</td>)}</tr>)}</tbody>
  </table>
);

export default function FormDetail() {
  const { id } = useParams();
  const base = `/office/acceptances/${id}`;
  const [a, setA] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [receivedDate, setReceivedDate] = useState(today());
  const [reason, setReason] = useState('');
  const [remark, setRemark] = useState('');
  const [file, setFile] = useState(null);

  const load = useCallback(() => get(base).then(setA).catch((e) => setError(e.message)), [base]);
  useEffect(() => { load(); }, [load]);

  if (!a) return error ? <div style={s.error}>{error}</div> : <div>Loading…</div>;

  const run = async (path, body, confirmText) => {
    if (confirmText && !window.confirm(confirmText)) return;
    setBusy(true);
    setError('');
    try {
      await post(base + path, body);
      setReason('');
      setRemark('');
    } catch (e) {
      setError(e.message);
    }
    await load();
    setBusy(false);
  };

  const complete = () => {
    const form = new FormData();
    form.append('signed_file', file);
    run('/complete', form, 'Complete this form? This is final.');
  };

  const can = (action) => a.actions.includes(action);
  const d = a.department;
  const sum = a.summary;
  const link = (label, path) => <button style={s.btn('#0f766e')} onClick={() => openFile(path)}>{label}</button>;

  return (
    <>
      <h1 style={s.h1}>{a.acceptance_code} <span style={s.badge(a.status)}>{a.status}</span></h1>

      <div style={s.card}>
        <h2 style={s.h2}>{d.department_name}, {d.campus}</h2>
        <div style={{ fontSize: 13, lineHeight: 1.8 }}>
          HOD: {d.hod_name} ({d.hod_designation}) · {d.hod_mobile} · {d.hod_email}<br />
          Bank: {d.account_name} · {d.account_number} · {d.bank_name}, {d.branch_name} · IFSC {d.ifsc_code}<br />
          Submitted {day(a.submitted_at)} · Received {day(a.received_date)} · Proceedings {a.proceedings_no || '—'}
          {a.rejection_reason && a.status === 'rejected' && <><br /><b>Rejected:</b> {a.rejection_reason}</>}
        </div>
        <div style={{ ...s.row, marginTop: 12 }}>
          {a.has_pdf && link('Acceptance form', `${base}/pdf`)}
          {a.has_proceedings && link('Proceedings', `${base}/proceedings`)}
          {a.has_signed_proceedings && link('Signed copy', `${base}/proceedings/signed`)}
        </div>
      </div>

      <div style={s.card}>
        <h2 style={s.h2}>Testing works</h2>
        <Table head={['Work', 'Firm', 'Period', 'Payments', 'Firm letter']} rows={a.works.map((w) => [
          w.work_name,
          <>{w.firm_name}<br /><small>{w.gst_number}</small></>,
          `${day(w.start_date)} to ${day(w.end_date)}`,
          w.payments.map((p, i) => <div key={i}>{money(p.amount)} (TDS {money(p.tds_amount)}) · {p.mode} · {p.ref_no} · {day(p.payment_date)}</div>),
          link('View', `${base}/works/${w.id}/letter`),
        ])} />
      </div>

      <div style={s.card}>
        <h2 style={s.h2}>Distribution</h2>
        <Table head={['Charges', 'GST', 'Available', 'University', 'Department', 'CSRC', 'Remuneration']}
          rows={[[sum.charges, sum.gst, sum.available, sum.auOverhead, sum.deptOverhead, sum.csrcOverhead, sum.remuneration].map(money)]} />
      </div>

      <div style={s.card}>
        <h2 style={s.h2}>Staff remuneration</h2>
        <Table head={['Name', 'Designation', 'Staff ID', 'PAN', 'Amount']} rows={a.remuneration.map((r) => [
          r.staff_name, r.designation, r.staff_code,
          <>{r.pan_number} {r.has_pan_file && link('View', `/office/staff/${r.staff_id}/pan`)}</>,
          money(r.amount),
        ])} />
      </div>

      {error && <div style={s.error}>{error}</div>}
      {a.actions.length > 0 && (
        <div style={{ ...s.card, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <h2 style={{ ...s.h2, margin: 0 }}>Actions</h2>
          {can('receive') && (
            <div style={s.row}>
              <label style={{ fontSize: 13 }}>Hard copy received on</label>
              <input type="date" style={s.input} max={today()} value={receivedDate} onChange={(e) => setReceivedDate(e.target.value)} />
              <button style={s.btn()} disabled={busy} onClick={() => run('/receive', { received_date: receivedDate })}>Mark received</button>
            </div>
          )}
          {can('generate') && (
            <div style={s.row}>
              <button style={s.btn('#7c3aed')} disabled={busy} onClick={() => run('/proceedings/generate')}>
                {a.has_proceedings ? 'Regenerate proceedings' : 'Generate proceedings'}
              </button>
            </div>
          )}
          {can('complete') && a.has_proceedings && (
            <div style={s.row}>
              <label style={{ fontSize: 13 }}>Signed proceedings (PDF/JPG/PNG, under 5 MB)</label>
              <input type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0] || null)} />
              <button style={s.btn('#16a34a')} disabled={busy || !file} onClick={complete}>Complete</button>
            </div>
          )}
          {can('remark') && (
            <div style={s.row}>
              <input style={{ ...s.input, flex: 1 }} placeholder="Office remark" value={remark} onChange={(e) => setRemark(e.target.value)} />
              <button style={s.btn('#475569')} disabled={busy || !remark.trim()} onClick={() => run('/remarks', { remarks: remark })}>Add remark</button>
            </div>
          )}
          {can('reject') && (
            <div style={s.row}>
              <input style={{ ...s.input, flex: 1 }} placeholder="Reason for rejecting" value={reason} onChange={(e) => setReason(e.target.value)} />
              <button style={s.btn('#dc2626')} disabled={busy || reason.trim().length < 5} onClick={() => run('/reject', { reason }, 'Reject this form?')}>Reject</button>
            </div>
          )}
        </div>
      )}

      <div style={s.card}>
        <h2 style={s.h2}>History</h2>
        {a.history.map((h) => (
          <div key={h.id} style={{ fontSize: 12.5, padding: '4px 0' }}>
            <b>{h.by_name}</b> ({h.by_role}): {h.action.replaceAll('_', ' ')} <span style={{ color: '#94a3b8' }}>{day(h.created_at)}</span>
            {h.remarks && <div style={{ color: '#475569' }}>{h.remarks}</div>}
          </div>
        ))}
      </div>
    </>
  );
}
