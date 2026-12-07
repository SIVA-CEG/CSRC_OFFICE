import React, { useEffect, useMemo, useState } from 'react';
import { get, download } from '../api';
import { s, today, money } from '../ui';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const monthLabel = (m) => `${MONTHS[Number(m.slice(5, 7)) - 1]} ${m.slice(0, 4)}`;
const fyCode = (startYear) => `${String(startYear % 100).padStart(2, '0')}${String((startYear + 1) % 100).padStart(2, '0')}`;
const fyLabel = (code) => `20${code.slice(0, 2)}-20${code.slice(2)}`;

function fyOptions() {
  const t = today();
  const start = Number(t.slice(5, 7)) >= 4 ? Number(t.slice(0, 4)) : Number(t.slice(0, 4)) - 1; // FY runs April to March
  return [0, 1, 2, 3, 4].map((i) => fyCode(start - i));
}

const COLS = [['forms', 'Forms', (v) => v], ['received', 'Received', money], ['tds', 'TDS', money], ['charges', 'Charges', money], ['gst', 'GST', money],
  ['available', 'Available', money], ['auOverhead', 'University', money], ['deptOverhead', 'Department', money], ['csrcOverhead', 'CSRC', money], ['remuneration', 'Remuneration', money]];

function Table({ first, rows, total }) {
  return (
    <table style={s.table}>
      <thead><tr><th style={s.th}>{first.label}</th>{COLS.map(([k, label]) => <th key={k} style={s.th}>{label}</th>)}</tr></thead>
      <tbody>
        {rows.map((r) => (
          <tr key={first.key(r)}>
            <td style={s.td}>{first.cell(r)}</td>
            {COLS.map(([k, , fmt]) => <td key={k} style={s.td}>{fmt(r[k])}</td>)}
          </tr>
        ))}
        <tr style={{ fontWeight: 800 }}>
          <td style={s.td}>Total</td>
          {COLS.map(([k, , fmt]) => <td key={k} style={s.td}>{fmt(total[k])}</td>)}
        </tr>
      </tbody>
    </table>
  );
}

export default function Reports() {
  const fys = useMemo(fyOptions, []);
  const [f, setF] = useState({ fy: fys[0], department: '', status: '', from: '', to: '' });
  const [depts, setDepts] = useState([]);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { get('/office/departments').then(setDepts).catch(() => {}); }, []);

  const query = useMemo(() => {
    const p = new URLSearchParams({ fy: f.fy });
    ['department', 'status', 'from', 'to'].forEach((k) => { if (f[k]) p.set(k, f[k]); });
    return p.toString();
  }, [f]);

  useEffect(() => {
    let stale = false;
    setLoading(true);
    get(`/office/reports/summary?${query}`)
      .then((d) => { if (!stale) { setData(d); setError(''); } })
      .catch((e) => { if (!stale) setError(e.message); })
      .finally(() => { if (!stale) setLoading(false); });
    return () => { stale = true; };
  }, [query]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  return (
    <>
      <h1 style={s.h1}>Reports</h1>
      <div className="no-print" style={{ ...s.row, marginBottom: 14 }}>
        <select style={s.input} value={f.fy} onChange={set('fy')}>{fys.map((c) => <option key={c} value={c}>FY {fyLabel(c)}</option>)}</select>
        <select style={s.input} value={f.department} onChange={set('department')}>
          <option value="">All departments</option>
          {depts.map((d) => <option key={d.id} value={d.id}>{d.department_name} ({d.campus})</option>)}
        </select>
        <select style={s.input} value={f.status} onChange={set('status')}>
          <option value="">Pending, received and completed</option>
          {['pending', 'received', 'completed'].map((v) => <option key={v} value={v}>{v} only</option>)}
        </select>
        <label style={{ fontSize: 12.5 }}>From <input type="date" style={s.input} value={f.from} onChange={set('from')} /></label>
        <label style={{ fontSize: 12.5 }}>To <input type="date" style={s.input} value={f.to} onChange={set('to')} /></label>
        <button style={s.btn('#16a34a')} disabled={!data} onClick={() => download(`/office/reports/export.csv?${query}`, `testing-report-${f.fy}.csv`)}>Download CSV</button>
        <button style={s.btn('#475569')} disabled={!data} onClick={() => download(`/office/reports/export.pdf?${query}`, `testing-report-${f.fy}.pdf`)}>Download PDF</button>
      </div>
      {error && <div style={s.error}>{error}</div>}
      {loading && !data && 'Loading…'}
      {data && (
        <>
          <p style={{ fontSize: 12.5, color: '#64748b' }}>
            {data.from} to {data.to} · pending {data.by_status.pending}, received {data.by_status.received}, completed {data.by_status.completed}. Rejected forms are not counted.
          </p>
          <div style={s.card}>
            <h2 style={s.h2}>By department</h2>
            {data.by_department.length === 0 ? 'No forms in this period.' : (
              <Table first={{ label: 'Department', key: (r) => r.department_id, cell: (r) => <>{r.department_name}<br /><small>{r.campus}</small></> }} rows={data.by_department} total={data.totals} />
            )}
          </div>
          <div style={s.card}>
            <h2 style={s.h2}>By month</h2>
            {data.by_month.length === 0 ? 'No forms in this period.' : (
              <Table first={{ label: 'Month', key: (r) => r.month, cell: (r) => monthLabel(r.month) }} rows={data.by_month} total={data.totals} />
            )}
          </div>
        </>
      )}
    </>
  );
}
