import React, { useEffect, useState } from 'react';
import { get, openFile } from '../api';
import Pager from '../components/Pager';
import { s } from '../ui';

export default function Staff() {
  const [q, setQ] = useState('');
  const [department, setDepartment] = useState('');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [depts, setDepts] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => { get('/office/departments').then(setDepts).catch(() => {}); }, []);

  useEffect(() => {
    let stale = false;
    const p = new URLSearchParams({ page, pageSize: 20 });
    if (q) p.set('q', q);
    if (department) p.set('department', department);
    const timer = setTimeout(() => {
      get(`/office/staff?${p}`)
        .then((d) => { if (!stale) { setData(d); setError(''); } })
        .catch((e) => { if (!stale) setError(e.message); });
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [q, department, page]);

  return (
    <>
      <h1 style={s.h1}>Staff</h1>
      <p style={{ fontSize: 13, color: '#64748b', marginTop: -8 }}>Read only. Departments manage their own staff.</p>
      <div style={{ ...s.row, marginBottom: 14 }}>
        <input style={{ ...s.input, minWidth: 240 }} placeholder="Search name, staff ID, PAN, designation…" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
        <select style={s.input} value={department} onChange={(e) => { setDepartment(e.target.value); setPage(1); }}>
          <option value="">All departments</option>
          {depts.map((d) => <option key={d.id} value={d.id}>{d.department_name} ({d.campus})</option>)}
        </select>
      </div>
      {error && <div style={s.error}>{error}</div>}
      <div style={s.card}>
        {!data ? 'Loading…' : data.items.length === 0 ? 'No staff found.' : (
          <table style={s.table}>
            <thead><tr>{['Name', 'Designation', 'Staff ID', 'Type', 'PAN', 'Department', ''].map((h, i) => <th key={i} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>
              {data.items.map((m) => (
                <tr key={m.id}>
                  <td style={s.td}>{m.staff_name}</td>
                  <td style={s.td}>{m.designation}</td>
                  <td style={s.td}>{m.staff_code}</td>
                  <td style={s.td}>{m.staff_type}</td>
                  <td style={s.td}>{m.pan_number}</td>
                  <td style={s.td}>{m.department_name}<br /><small>{m.campus}</small></td>
                  <td style={s.td}>{m.has_pan_file && <button style={s.btn('#0f766e')} onClick={() => openFile(`/office/staff/${m.id}/pan`)}>PAN file</button>}</td>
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
