import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { s, inr, fmtDate, badge } from '../ui';

const empty = {
  title: '', category: '', description: '', objectives: '', eligibility: '', mode: 'Offline', venue: '',
  coordinator: '', start_date: '', end_date: '', duration_text: '', fee: 0, seats_total: 30,
};

export default function Trainings() {
  const [rows, setRows] = useState([]);
  const [form, setForm] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const load = () => api.get('/trainings').then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));
  useEffect(() => { load(); }, []);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const save = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (form.id) await api.put(`/trainings/${form.id}`, form);
      else await api.post('/trainings', form);
      setForm(null); load();
    } catch (x) { setErr(errMsg(x)); }
    finally { setBusy(false); }
  };

  const toggle = async (t) => {
    try { await api.patch(`/trainings/${t.id}/status`, { status: t.status === 'open' ? 'closed' : 'open' }); load(); }
    catch (x) { setErr(errMsg(x)); }
  };

  const remove = async (t) => {
    if (!window.confirm(`Delete "${t.title}"?`)) return;
    try { await api.delete(`/trainings/${t.id}`); load(); } catch (x) { setErr(errMsg(x)); }
  };

  // plain function, NOT a component, so inputs keep focus while typing
  const field = (k, label, type = 'text', area = false) => (
    <div>
      <label style={s.label}>{label}</label>
      {area
        ? <textarea rows={3} style={s.input} value={form[k] ?? ''} onChange={set(k)} />
        : <input type={type} style={s.input} value={form[k] ?? ''} onChange={set(k)} />}
    </div>
  );

  return (
    <>
      <div style={{ ...s.row, justifyContent: 'space-between' }}>
        <h1 style={s.h1}>Trainings</h1>
        {!form && <button style={s.btn()} onClick={() => { setErr(''); setForm(empty); }}>+ New training</button>}
      </div>
      {err && <div style={s.error}>{err}</div>}

      {form && (
        <form style={s.card} onSubmit={save}>
          <h3 style={{ marginTop: 0 }}>{form.id ? 'Edit training' : 'New training'}</h3>
          <div style={s.grid2}>
            {field('title', 'Title *')}
            {field('category', 'Category')}
            {field('start_date', 'Start date *', 'date')}
            {field('end_date', 'End date *', 'date')}
            {field('duration_text', 'Duration (e.g. 5 days)')}
            {field('venue', 'Venue')}
            {field('coordinator', 'Coordinator')}
            <div>
              <label style={s.label}>Mode</label>
              <select style={s.input} value={form.mode} onChange={set('mode')}>
                <option>Offline</option><option>Online</option><option>Hybrid</option>
              </select>
            </div>
            {field('fee', 'Fee (₹, 0 for free)', 'number')}
            {field('seats_total', 'Total seats *', 'number')}
          </div>
          <div style={{ marginTop: 12 }}>{field('description', 'Description', 'text', true)}</div>
          <div style={{ marginTop: 12 }}>{field('objectives', 'What participants will learn (one per line)', 'text', true)}</div>
          <div style={{ marginTop: 12 }}>{field('eligibility', 'Eligibility', 'text', true)}</div>
          <div style={{ ...s.row, marginTop: 14 }}>
            <button style={s.btn('#16a34a')} disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
            <button type="button" style={s.btn('#64748b')} onClick={() => setForm(null)}>Cancel</button>
          </div>
        </form>
      )}

      <div style={{ ...s.card, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            {['Training', 'Dates', 'Fee', 'Seats', 'Status', 'Actions'].map((h) => <th key={h} style={s.th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {rows.length === 0 && <tr><td style={s.td} colSpan={6}>No trainings yet.</td></tr>}
            {rows.map((t) => (
              <tr key={t.id}>
                <td style={s.td}><b>{t.title}</b><br /><span style={s.muted}>{t.category} · {t.mode}</span></td>
                <td style={s.td}>{fmtDate(t.start_date)} – {fmtDate(t.end_date)}</td>
                <td style={s.td}>{inr(t.fee)}</td>
                <td style={s.td}>{t.seats_taken} / {t.seats_total}</td>
                <td style={s.td}><span style={badge(t.status)}>{t.status}</span></td>
                <td style={s.td}>
                  <div style={s.row}>
                    <button style={s.small()} onClick={() => { setErr(''); setForm(t); window.scrollTo(0, 0); }}>Edit</button>
                    <button style={s.small('#d97706')} onClick={() => toggle(t)}>{t.status === 'open' ? 'Close' : 'Reopen'}</button>
                    <button style={s.small('#dc2626')} onClick={() => remove(t)}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}