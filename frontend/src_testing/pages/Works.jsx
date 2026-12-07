import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { get, openFile } from '../api';
import Pager from '../components/Pager';
import { s, day, money } from '../ui';

const EMPTY = { q: '', status: '', department: '', userType: '', govPrivate: '', machine: '', from: '', to: '' };
const PARAM = { q: 'q', status: 'status', department: 'department', userType: 'user_type', govPrivate: 'gov_private', machine: 'machine', from: 'from', to: 'to' };

export default function Works() {
  const [f, setF] = useState(EMPTY);
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [depts, setDepts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { get('/office/departments').then(setDepts).catch(() => {}); }, []);

  useEffect(() => {
    let stale = false;
    const p = new URLSearchParams({ page, pageSize: 20 });
    Object.entries(PARAM).forEach(([key, name]) => { if (f[key]) p.set(name, f[key]); });
    const timer = setTimeout(() => {
      get(`/office/works?${p}`)
        .then((d) => { if (!stale) { setData(d); setError(''); } })
        .catch((e) => { if (!stale) setError(e.message); });
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [f, page]);

  const set = (key) => (e) => { setF({ ...f, [key]: e.target.value }); setPage(1); };
  const filtered = JSON.stringify(f) !== JSON.stringify(EMPTY);

  return (
    <>
      <h1 style={s.h1}>Overall Testing Works</h1>
      <div style={{ ...s.row, marginBottom: 14 }}>
        <input style={{ ...s.input, minWidth: 240 }} placeholder="Search work, firm, ID, GST, machine…" value={f.q} onChange={set('q')} />
        <select style={s.input} value={f.department} onChange={set('department')}>
          <option value="">All departments</option>
          {depts.map((d) => <option key={d.id} value={d.id}>{d.department_name} ({d.campus})</option>)}
        </select>
        <select style={s.input} value={f.status} onChange={set('status')}>
          <option value="">All statuses</option>
          {['pending', 'received', 'completed', 'rejected'].map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <select style={s.input} value={f.userType} onChange={set('userType')}>
          <option value="">All user types</option>
          {['Firm', 'Institution', 'Individual'].map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <select style={s.input} value={f.govPrivate} onChange={set('govPrivate')}>
          <option value="">Government / Private</option>
          {['Government', 'Private'].map((v) => <option key={v} value={v}>{v}</option>)}
        </select>
        <input style={s.input} placeholder="Machine" value={f.machine} onChange={set('machine')} />
        <label style={{ fontSize: 12.5 }}>From <input type="date" style={s.input} value={f.from} onChange={set('from')} /></label>
        <label style={{ fontSize: 12.5 }}>To <input type="date" style={s.input} value={f.to} onChange={set('to')} /></label>
        {filtered && <button style={s.btn('#64748b')} onClick={() => { setF(EMPTY); setPage(1); }}>Clear</button>}
      </div>
      {error && <div style={s.error}>{error}</div>}
      {data && <p style={{ fontSize: 12.5, color: '#64748b' }}>{data.total} works · received {money(data.totals.received)} · TDS {money(data.totals.tds)}</p>}
      <div style={s.card}>
        {!data ? 'Loading…' : data.items.length === 0 ? 'No works found.' : (
          <table style={s.table}>
            <thead><tr>{['Acceptance ID', 'Testing work', 'Firm', 'Department', 'Period', 'Machine', 'Received', 'Status', ''].map((h, i) => <th key={i} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>
              {data.items.map((w) => (
                <tr key={w.id}>
                  <td style={s.td}><Link to={`/testing-office/form/${w.acceptance_id}`}>{w.acceptance_code}</Link></td>
                  <td style={s.td}>{w.work_name}</td>
                  <td style={s.td}>{w.firm_name}<br /><small>{w.gst_number || '—'} · {w.user_type} · {w.gov_private}</small></td>
                  <td style={s.td}>{w.department_name}<br /><small>{w.campus}</small></td>
                  <td style={s.td}>{day(w.start_date)}<br /><small>to {day(w.end_date)}</small></td>
                  <td style={s.td}>{w.machine_used}</td>
                  <td style={s.td}>{money(w.received)}<br /><small>TDS {money(w.tds)}</small></td>
                  <td style={s.td}><span style={s.badge(w.status)}>{w.status}</span></td>
                  <td style={s.td}>{w.has_letter && <button style={s.btn('#0f766e')} onClick={() => openFile(`/office/acceptances/${w.acceptance_id}/works/${w.id}/letter`)}>Letter</button>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {data && <Pager page={page} total={data.total} pageSize={data.pageSize} onPage={setPage} />}
    </>
  );
}
