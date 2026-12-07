import React, { useCallback, useEffect, useState } from 'react';
import { get, post, put, patch, getAuth } from '../api';
import { s } from '../ui';

// [field, label, createOnly]
const FIELDS = [
  ['username', 'User ID (login)', true], ['campus', 'Campus'], ['department_name', 'Department / Centre'],
  ['hod_name', 'HOD name'], ['hod_designation', 'HOD designation'], ['hod_mobile', 'HOD mobile (10 digits)'], ['hod_email', 'HOD e-mail'],
  ['account_name', 'Account name'], ['account_number', 'Account number'], ['bank_name', 'Bank'], ['branch_name', 'Branch'],
  ['ifsc_code', 'IFSC code'], ['micr_code', 'MICR code'],
];

export default function Departments() {
  const canEdit = getAuth()?.user?.role === 'assistant'; // the server enforces this too
  const [rows, setRows] = useState(null);
  const [q, setQ] = useState('');
  const [active, setActive] = useState('');
  const [form, setForm] = useState(null); // null = closed, { id?, values }
  const [secret, setSecret] = useState(null); // one-time password notice
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (active) p.set('active', active);
    return get(`/office/departments?${p}`).then(setRows).catch((e) => setError(e.message));
  }, [q, active]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try { await fn(); await load(); } catch (e) { setError(e.message); }
    setBusy(false);
  };

  const save = () => run(async () => {
    const v = form.values;
    if (form.id) {
      const body = {};
      FIELDS.filter(([, , createOnly]) => !createOnly).forEach(([k]) => { body[k] = v[k] || ''; });
      await put(`/office/departments/${form.id}`, body);
    } else {
      const r = await post('/office/departments', v);
      setSecret({ username: r.department.username, password: r.initial_password });
    }
    setForm(null);
  });

  const reset = (d) => {
    if (!window.confirm(`Reset the password of ${d.username}? Their current password stops working.`)) return;
    run(async () => { const r = await post(`/office/departments/${d.id}/reset-password`); setSecret({ username: r.username, password: r.initial_password }); });
  };
  const toggle = (d) => {
    if (d.active && !window.confirm(`Disable ${d.username}? They will not be able to sign in.`)) return;
    run(() => patch(`/office/departments/${d.id}/active`, { active: !d.active }));
  };

  return (
    <>
      <h1 style={s.h1}>Departments</h1>
      <div style={{ ...s.row, marginBottom: 14 }}>
        <input style={{ ...s.input, minWidth: 240 }} placeholder="Search department, campus, user ID…" value={q} onChange={(e) => setQ(e.target.value)} />
        <select style={s.input} value={active} onChange={(e) => setActive(e.target.value)}>
          <option value="">Active and disabled</option>
          <option value="true">Active only</option>
          <option value="false">Disabled only</option>
        </select>
        {canEdit && <button style={s.btn('#0f766e')} onClick={() => setForm({ values: {} })}>+ New department</button>}
      </div>
      {error && <div style={s.error}>{error}</div>}

      {secret && (
        <div style={{ ...s.card, borderColor: '#f59e0b', background: '#fffbeb' }}>
          <b>Password for {secret.username}: </b><code style={{ fontSize: 16 }}>{secret.password}</code>
          <p style={{ fontSize: 12.5, margin: '8px 0' }}>This is shown only once. Give it to the department now; it cannot be shown again.</p>
          <button style={s.btn('#475569')} onClick={() => setSecret(null)}>I have noted it</button>
        </div>
      )}

      {form && (
        <div style={s.card}>
          <h2 style={s.h2}>{form.id ? 'Edit department' : 'New department'}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 12 }}>
            {FIELDS.filter(([, , createOnly]) => !createOnly || !form.id).map(([key, label]) => (
              <label key={key} style={{ fontSize: 12, fontWeight: 700, color: '#475569', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {label}
                <input style={s.input} value={form.values[key] || ''} onChange={(e) => setForm({ ...form, values: { ...form.values, [key]: e.target.value } })} />
              </label>
            ))}
          </div>
          <div style={{ ...s.row, marginTop: 14 }}>
            <button style={s.btn('#16a34a')} disabled={busy} onClick={save}>{form.id ? 'Save changes' : 'Create department'}</button>
            <button style={s.btn('#64748b')} onClick={() => setForm(null)}>Cancel</button>
          </div>
        </div>
      )}

      <div style={s.card}>
        {!rows ? 'Loading…' : rows.length === 0 ? 'No departments found.' : (
          <table style={s.table}>
            <thead><tr>{['Campus', 'Department', 'User ID', 'HOD', 'Staff', 'Forms', 'Status', ''].map((h, i) => <th key={i} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>
              {rows.map((d) => (
                <tr key={d.id}>
                  <td style={s.td}>{d.campus}</td>
                  <td style={s.td}>{d.department_name}</td>
                  <td style={s.td}>{d.username}</td>
                  <td style={s.td}>{d.hod_name || '—'}<br /><small>{d.hod_mobile}</small></td>
                  <td style={s.td}>{d.staff_count}</td>
                  <td style={s.td}>{d.forms_count}</td>
                  <td style={s.td}><span style={s.badge(d.active ? 'completed' : 'rejected')}>{d.active ? 'active' : 'disabled'}</span></td>
                  <td style={{ ...s.td, whiteSpace: 'nowrap' }}>
                    {canEdit && (
                      <div style={s.row}>
                        <button style={s.btn('#4f46e5')} onClick={() => setForm({ id: d.id, values: { ...d } })}>Edit</button>
                        <button style={s.btn('#7c3aed')} disabled={busy} onClick={() => reset(d)}>Reset password</button>
                        <button style={s.btn(d.active ? '#dc2626' : '#16a34a')} disabled={busy} onClick={() => toggle(d)}>{d.active ? 'Disable' : 'Enable'}</button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
