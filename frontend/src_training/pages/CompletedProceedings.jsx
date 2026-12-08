import { useEffect, useMemo, useState } from 'react';
import api, { errMsg } from '../api';
import { s, inr, fmtDate } from '../ui';

const EMPTY = { q: '', fund: '', kind: '', by: '', year: '', from: '', to: '', cfrom: '', cto: '', min: '', max: '' };

export default function CompletedProceedings() {
  const [rows, setRows] = useState([]);
  const [cfg, setCfg] = useState(null);
  const [f, setF] = useState(EMPTY);
  const [err, setErr] = useState('');

  useEffect(() => {
    api.get('/proceedings', { params: { status: 'completed' } }).then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));
    api.get('/proceedings/config').then((r) => setCfg(r.data)).catch(() => {});
  }, []);

  const set = (k) => (e) => { const v = e.target.value; setF((p) => ({ ...p, [k]: v })); };
  const fundLabel = (v) => cfg?.fundTypes.find(([k]) => k === v)?.[1] || v || '';

  const years = [...new Set(rows.map((r) => r.proceeding_year))].sort((a, b) => b - a);
  const people = [...new Set(rows.map((r) => r.created_by_name).filter(Boolean))].sort();

  // every attribute of a proceeding goes into one searchable string
  const hay = (r) => [
    `${r.serial_no}/CSRC/Training/${r.proceeding_year}`, r.serial_no, r.proceeding_year,
    r.title, r.org_short, r.dept_label, r.coordinator_line, r.programme_kind, fundLabel(r.fund_type), r.payee_name,
    `volume ${r.reg_volume}`, r.reg_volume, `sl no ${r.reg_sl_no}`, r.reg_sl_no, `page ${r.reg_page}`, r.reg_page,
    r.created_by_name, r.completed_by_name,
    fmtDate(r.proceeding_date), r.proceeding_date, fmtDate(r.completed_on), r.completed_on,
    r.sanction_amount, inr(r.sanction_amount), r.available, inr(r.available),
    r.gst, inr(r.gst), r.oh_total, inr(r.oh_total), r.coordinator_fee, inr(r.coordinator_fee),
  ].join(' ').toLowerCase();

  const shown = useMemo(() => {
    const words = f.q.toLowerCase().trim().split(/\s+/).filter(Boolean);
    return rows.filter((r) => {
      if (f.fund && r.fund_type !== f.fund) return false;
      if (f.kind && r.programme_kind !== f.kind) return false;
      if (f.by && r.created_by_name !== f.by) return false;
      if (f.year && String(r.proceeding_year) !== f.year) return false;
      if (f.from && r.proceeding_date < f.from) return false;
      if (f.to && r.proceeding_date > f.to) return false;
      if (f.cfrom && (r.completed_on || '') < f.cfrom) return false;
      if (f.cto && (r.completed_on || '') > f.cto) return false;
      if (f.min !== '' && Number(r.sanction_amount) < Number(f.min)) return false;
      if (f.max !== '' && Number(r.sanction_amount) > Number(f.max)) return false;
      if (words.length) { const h = hay(r); if (!words.every((w) => h.includes(w))) return false; }
      return true;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, f, cfg]);

  const total = shown.reduce((a, r) => a + Number(r.sanction_amount), 0);
  const filtered = JSON.stringify(f) !== JSON.stringify(EMPTY);

  const openPdf = async (id) => {
    try {
      const r = await api.get(`/proceedings/${id}/pdf`, { responseType: 'blob' });
      window.open(URL.createObjectURL(r.data), '_blank');
    } catch (x) { setErr(errMsg(x)); }
  };

  const lab = (t, node) => (<div><label style={s.label}>{t}</label>{node}</div>);

  return (
    <>
      <h1 style={s.h1}>Completed Proceedings</h1>
      {err && <div style={s.error}>{err}</div>}

      <div style={s.card}>
        <label style={s.label}>Search (number, programme, department, coordinator, amount, register no., date, name…)</label>
        <input style={s.input} placeholder="Type any words, e.g. mining 2026 530000" value={f.q} onChange={set('q')} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 12, marginTop: 12 }}>
          {lab('Fund type', (
            <select style={s.input} value={f.fund} onChange={set('fund')}>
              <option value="">All</option>
              {(cfg?.fundTypes || []).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>))}
          {lab('Type of programme', (
            <select style={s.input} value={f.kind} onChange={set('kind')}>
              <option value="">All</option>
              {(cfg?.programmeKinds || []).map((k) => <option key={k}>{k}</option>)}
            </select>))}
          {lab('Year', (
            <select style={s.input} value={f.year} onChange={set('year')}>
              <option value="">All</option>
              {years.map((y) => <option key={y}>{y}</option>)}
            </select>))}
          {lab('Prepared by', (
            <select style={s.input} value={f.by} onChange={set('by')}>
              <option value="">All</option>
              {people.map((p) => <option key={p}>{p}</option>)}
            </select>))}
          {lab('Dated from', <input type="date" style={s.input} value={f.from} onChange={set('from')} />)}
          {lab('Dated to', <input type="date" style={s.input} value={f.to} onChange={set('to')} />)}
          {lab('Completed from', <input type="date" style={s.input} value={f.cfrom} onChange={set('cfrom')} />)}
          {lab('Completed to', <input type="date" style={s.input} value={f.cto} onChange={set('cto')} />)}
          {lab('Sanctioned min (₹)', <input type="number" style={s.input} value={f.min} onChange={set('min')} />)}
          {lab('Sanctioned max (₹)', <input type="number" style={s.input} value={f.max} onChange={set('max')} />)}
        </div>

        <div style={{ ...s.row, justifyContent: 'space-between', marginTop: 12 }}>
          <span style={s.muted}>{shown.length} of {rows.length} proceeding(s) · {inr(total)} sanctioned</span>
          {filtered && <button type="button" style={s.small('#64748b')} onClick={() => setF(EMPTY)}>Clear filters</button>}
        </div>
      </div>

      <div style={{ ...s.card, padding: 0, overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead><tr>
            {['Proceeding No.', 'Dated', 'Programme', 'Fund type', 'Sanctioned', 'Prepared by', 'Completed', ''].map((h) => <th key={h} style={s.th}>{h}</th>)}
          </tr></thead>
          <tbody>
            {shown.length === 0 && <tr><td style={s.td} colSpan={8}>{rows.length ? 'No proceedings match the filters.' : 'No completed proceedings yet.'}</td></tr>}
            {shown.map((r) => (
              <tr key={r.id}>
                <td style={s.td}><b>{r.serial_no}/CSRC/Training/{r.proceeding_year}</b></td>
                <td style={s.td}>{fmtDate(r.proceeding_date)}</td>
                <td style={s.td}>{r.title}<br /><span style={s.muted}>{r.dept_label} · {r.programme_kind}</span></td>
                <td style={s.td}>{fundLabel(r.fund_type)}</td>
                <td style={s.td}>{inr(r.sanction_amount)}</td>
                <td style={s.td}>{r.created_by_name}</td>
                <td style={s.td}>{fmtDate(r.completed_on)}<br /><span style={s.muted}>{r.completed_by_name}</span></td>
                <td style={s.td}><button style={s.small()} onClick={() => openPdf(r.id)}>PDF</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}