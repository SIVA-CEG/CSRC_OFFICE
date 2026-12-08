import { useEffect, useState } from 'react';
import api, { errMsg } from '../api';
import { s, inr, fmtDate } from '../ui';

const today = () => new Date().toISOString().slice(0, 10);

const blank = () => ({
  serial_no: '', proceeding_date: today(), training_id: '',
  fund_type: 'tds_deducted', programme_kind: 'Training Programme',
  programme_title: '', org_short: '', dept_label: '', coordinator_line: '',
  conducted_from: '', conducted_to: '',
  refs: [], para1: '', para2: '',
  amount_received: '', tds_amount: '', gst_rate: '18', oh_percent: '30',
  rs_payer: '', rs_partner: '', share_percent: '10', partner_tds_percent: '2',
  batches: [{ name: '', received: '' }],
  coordinator_mode: 'claim', payee_name: '', payee_ac_no: '', payee_ifsc: '',
  split_mode: 'single', split_rows: [{ label: '', amount: '' }],
  code_preset: '', codes: { univ: '', csrc: '', dept: '', gst: '', coord: '' }, coord_layout: 'separate',
  reg_volume: '', reg_sl_no: '', reg_page: '', to_block: '', copy_to: '',
});

const LAYOUTS = [
  ['separate', 'Separate table - Administrative and General Expenses'],
  ['same', 'Same table as overheads (Current Assets-Bank)'],
  ['omit', 'Not shown in the code table'],
];

export default function Proceedings() {
  const [cfg, setCfg] = useState(null);
  const [rows, setRows] = useState([]);
  const [trainings, setTrainings] = useState([]);
  const [form, setForm] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [preview, setPreview] = useState(null);
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState('');

  const canEdit = !!cfg?.canEdit;
  const loadList = () => api.get('/proceedings', { params: { status: 'draft' } }).then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e)));

  useEffect(() => {
    api.get('/proceedings/config').then((r) => {
      setCfg(r.data);
      if (r.data.canEdit) api.get('/trainings').then((t) => setTrainings(t.data)).catch(() => {});
    }).catch((e) => setErr(errMsg(e)));
    loadList();
  }, []);

  // live calculation while the form is open
  useEffect(() => {
    if (!form) { setPreview(null); return undefined; }
    const t = setTimeout(() => {
      api.post('/proceedings/preview', form)
        .then((r) => setPreview(r.data))
        .catch((e) => setPreview({ error: errMsg(e) }));
    }, 450);
    return () => clearTimeout(t);
  }, [form]);

  /* ── form helpers (plain functions, not components, so inputs keep focus) ── */
  const set = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, [k]: v })); };
  const setCode = (k) => (e) => { const v = e.target.value; setForm((f) => ({ ...f, codes: { ...f.codes, [k]: v } })); };
  const setArr = (k, i, patch) => setForm((f) => ({
    ...f, [k]: f[k].map((x, j) => (j !== i ? x : typeof x === 'string' ? patch : { ...x, ...patch })),
  }));
  const addTo = (k, row) => setForm((f) => ({ ...f, [k]: [...f[k], row] }));
  const delFrom = (k, i) => setForm((f) => ({ ...f, [k]: f[k].filter((_, j) => j !== i) }));

  const txt = (k, label, props = {}) => (
    <div>
      <label style={s.label}>{label}</label>
      <input style={s.input} value={form[k] ?? ''} onChange={set(k)} {...props} />
    </div>
  );
  const area = (k, label, rowsN = 3, props = {}) => (
    <div>
      <label style={s.label}>{label}</label>
      <textarea rows={rowsN} style={s.input} value={form[k] ?? ''} onChange={set(k)} {...props} />
    </div>
  );
  const sel = (label, value, onChange, options) => (
    <div>
      <label style={s.label}>{label}</label>
      <select style={s.input} value={value} onChange={onChange}>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );

  /* ── actions ── */
  const startNew = () => {
    setErr(''); setNote(''); setEditingId(null);
    setForm({ ...blank(), refs: [...cfg.defaultRefs] });
    window.scrollTo(0, 0);
  };
  const startEdit = async (id) => {
    setErr(''); setNote('');
    try {
      const r = (await api.get(`/proceedings/${id}`)).data;
      const b = blank();
      setForm({ ...b, ...r.payload, codes: { ...b.codes, ...(r.payload.codes || {}) } });
      setEditingId(id);
      window.scrollTo(0, 0);
    } catch (x) { setErr(errMsg(x)); }
  };
  const cancel = () => { setForm(null); setEditingId(null); setNote(''); };

  const save = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      if (editingId) await api.put(`/proceedings/${editingId}`, form);
      else await api.post('/proceedings', form);
      cancel(); loadList();
    } catch (x) { setErr(errMsg(x)); window.scrollTo(0, 0); }
    finally { setBusy(false); }
  };

  const remove = async (r) => {
    if (!window.confirm(`Delete proceeding ${r.serial_no}/${r.proceeding_year}?`)) return;
    try { await api.delete(`/proceedings/${r.id}`); loadList(); } catch (x) { setErr(errMsg(x)); }
  };

    const complete = async (r) => {
    if (!window.confirm(`Mark proceeding ${r.serial_no}/CSRC/Training/${r.proceeding_year} as completed?\n\nIt will move to Completed Proceedings and can no longer be edited or deleted.`)) return;
    try { await api.post(`/proceedings/${r.id}/complete`); loadList(); } catch (x) { setErr(errMsg(x)); }
  };

  const openPdf = async (id) => {
    try {
      const r = await api.get(`/proceedings/${id}/pdf`, { responseType: 'blob' });
      window.open(URL.createObjectURL(r.data), '_blank');
    } catch (x) { setErr(errMsg(x)); }
  };

  const pull = async () => {
    if (!form.training_id) return;
    try {
      const t = (await api.get(`/proceedings/pull-training/${form.training_id}`)).data;
      setForm((f) => ({
        ...f, programme_title: t.title, coordinator_line: f.coordinator_line || t.coordinator || '',
        conducted_from: t.start_date, conducted_to: t.end_date,
        fund_type: 'gst_inclusive', amount_received: String(t.paid_amount),
      }));
      setNote(`${t.paid_count} paid registration(s), total ${inr(t.paid_amount)}. This assumes the portal fee includes GST, so check it before saving.`);
    } catch (x) { setErr(errMsg(x)); }
  };

  const pickPreset = (e) => {
    const key = e.target.value;
    const pr = cfg.codePresets[key];
    setForm((f) => ({ ...f, code_preset: key, ...(pr ? { codes: { ...pr.codes }, coord_layout: pr.coord_layout } : {}) }));
  };

  const useDraft = (k) => preview?.suggest && setForm((f) => ({ ...f, [k]: preview.suggest[k] }));

  const isRS = form?.fund_type === 'revenue_share';
  const c = preview?.computed;
  const calcRows = c ? [
    [isRS ? 'Total share (all batches)' : 'Amount received', c.received],
    c.tds ? ['TDS', c.tds] : null,
    c.gst ? [`GST @ ${c.gst_rate}%`, c.gst] : null,
    ['Available fund', c.available],
    [`Overhead (${c.oh_pct}%)`, c.oh_total],
    ['   Registrar / Dept-Centre / CSRC', `${inr(c.oh.univ)} / ${inr(c.oh.dept)} / ${inr(c.oh.csrc)}`],
    [`Coordinator fee (${c.coord_pct}%)`, c.coordinator],
  ].filter(Boolean) : [];

  const shown = rows.filter((r) => `${r.serial_no}/${r.proceeding_year} ${r.title}`.toLowerCase().includes(q.toLowerCase()));
  const totalSanctioned = shown.reduce((a, r) => a + Number(r.sanction_amount), 0);

  return (
    <>
      <div style={{ ...s.row, justifyContent: 'space-between' }}>
        <h1 style={s.h1}>Proceedings</h1>
        {canEdit && !form && <button style={s.btn()} onClick={startNew}>+ New proceeding</button>}
      </div>
      {cfg && !canEdit && (
        <div style={{ ...s.card, background: '#f8fafc', fontSize: 13.5, color: '#475569' }}>
          View only. Proceedings are prepared by the assistant login. You can open any proceeding as a PDF.
        </div>
      )}
      {err && <div style={s.error}>{err}</div>}

      {form && (
        <form onSubmit={save}>
          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>{editingId ? 'Edit proceeding' : 'New proceeding'}</h3>
            <div style={s.grid2}>
              {txt('serial_no', 'Proceeding No. * (the number before /CSRC/Training/year)', { placeholder: 'e.g. 778' })}
              {txt('proceeding_date', 'Dated *', { type: 'date' })}
            </div>
            <div style={{ ...s.row, marginTop: 12, alignItems: 'flex-end' }}>
              <div style={{ flex: 1, minWidth: 240 }}>
                <label style={s.label}>Pre-fill from a portal training (optional)</label>
                <select style={s.input} value={form.training_id} onChange={set('training_id')}>
                  <option value="">- none, enter manually -</option>
                  {trainings.map((t) => <option key={t.id} value={t.id}>{t.title}</option>)}
                </select>
              </div>
              <button type="button" style={s.btn('#64748b')} onClick={pull}>Pull details</button>
            </div>
            {note && <div style={{ ...s.muted, marginTop: 8 }}>{note}</div>}
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>Programme</h3>
            <div style={s.grid2}>
              {sel('Type of programme', form.programme_kind, set('programme_kind'), cfg.programmeKinds.map((k) => [k, k]))}
              {txt('programme_title', 'Programme title *', { placeholder: 'Safety Auditors Training Programme' })}
              {txt('org_short', 'Short name for the Sub line', { placeholder: 'DME / SCoE / CASR' })}
              {txt('dept_label', 'Department / Centre the sanction is accorded to *', { placeholder: 'Head, Department of Mining Engineering' })}
            </div>
            <div style={{ marginTop: 12 }}>
              {txt('coordinator_line', 'Coordinator name, designation and department *', { placeholder: 'Dr. P. Balamadeswaran, Professor and Head, Department of Mining Engineering, CEG campus' })}
            </div>
            <div style={{ ...s.grid2, marginTop: 12 }}>
              {txt('conducted_from', 'Conducted from', { type: 'date' })}
              {txt('conducted_to', 'Conducted to', { type: 'date' })}
            </div>
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>References</h3>
            {form.refs.map((r, i) => (
              <div key={i} style={{ ...s.row, marginBottom: 8, flexWrap: 'nowrap' }}>
                <span style={{ width: 22 }}>{i + 1}.</span>
                <input style={s.input} value={r} onChange={(e) => setArr('refs', i, e.target.value)} />
                <button type="button" style={s.small('#dc2626')} onClick={() => delFrom('refs', i)}>✕</button>
              </div>
            ))}
            <button type="button" style={s.small('#64748b')} onClick={() => addTo('refs', '')}>+ Add reference</button>
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>Fund details</h3>
            <div style={s.grid2}>
              {sel('How the money was received', form.fund_type, set('fund_type'), cfg.fundTypes)}
              {txt('oh_percent', 'Overhead % (split equally into 3)', { type: 'number' })}
            </div>

            {!isRS && (
              <div style={{ ...s.grid2, marginTop: 12 }}>
                {txt('amount_received', form.fund_type === 'tds_deducted' ? 'Amount received in bank, after TDS (₹) *' : 'Amount received, including GST (₹) *', { type: 'number' })}
                {form.fund_type === 'tds_deducted' && txt('tds_amount', 'TDS deducted by the sponsor (₹) *', { type: 'number' })}
                {sel('GST rate', form.gst_rate, set('gst_rate'), cfg.gstRates.map((g) => [String(g), `${g}%`]))}
              </div>
            )}

            {isRS && (
              <>
                <div style={{ ...s.grid2, marginTop: 12 }}>
                  {txt('rs_payer', 'Department that released the money (short name) *', { placeholder: 'CASR' })}
                  {txt('rs_partner', 'Partner (short name) *', { placeholder: 'DUMS' })}
                  {txt('share_percent', 'Anna University share %', { type: 'number' })}
                  {txt('partner_tds_percent', 'TDS % on the partner share', { type: 'number' })}
                </div>
                <h4 style={{ margin: '14px 0 6px' }}>Batches</h4>
                {form.batches.map((b, i) => (
                  <div key={i} style={{ ...s.row, marginBottom: 8, flexWrap: 'nowrap' }}>
                    <input style={s.input} placeholder="Batch name e.g. 180th Batch" value={b.name} onChange={(e) => setArr('batches', i, { name: e.target.value })} />
                    <input style={{ ...s.input, maxWidth: 180 }} type="number" placeholder="Amount received (₹)" value={b.received} onChange={(e) => setArr('batches', i, { received: e.target.value })} />
                    <button type="button" style={s.small('#dc2626')} onClick={() => delFrom('batches', i)}>✕</button>
                  </div>
                ))}
                <button type="button" style={s.small('#64748b')} onClick={() => addTo('batches', { name: '', received: '' })}>+ Add batch</button>
              </>
            )}
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>Coordinator fee</h3>
            <div style={s.grid2}>
              {sel('Coordinator fee is', form.coordinator_mode, set('coordinator_mode'),
                [['claim', 'Claimed by the department / centre'], ['transfer_bank', 'Transferred to a bank account']])}
              {sel('Amount shown as', form.split_mode, set('split_mode'),
                [['single', 'Single amount'], ['split', 'Split into sub-heads (a, b, c …)']])}
            </div>
            {form.coordinator_mode === 'transfer_bank' && (
              <div style={{ ...s.grid2, marginTop: 12 }}>
                {txt('payee_name', 'Payee *', { placeholder: 'Director, Centre for Aerospace Research' })}
                {txt('payee_ac_no', 'Account number *')}
                {txt('payee_ifsc', 'IFSC code')}
              </div>
            )}
            {form.split_mode === 'split' && (
              <>
                <h4 style={{ margin: '14px 0 6px' }}>Sub-heads (must add up to the coordinator fee)</h4>
                {form.split_rows.map((r, i) => (
                  <div key={i} style={{ ...s.row, marginBottom: 8, flexWrap: 'nowrap' }}>
                    <input style={s.input} placeholder="Description" value={r.label} onChange={(e) => setArr('split_rows', i, { label: e.target.value })} />
                    <input style={{ ...s.input, maxWidth: 160 }} type="number" placeholder="Amount (₹)" value={r.amount} onChange={(e) => setArr('split_rows', i, { amount: e.target.value })} />
                    <button type="button" style={s.small('#dc2626')} onClick={() => delFrom('split_rows', i)}>✕</button>
                  </div>
                ))}
                <button type="button" style={s.small('#64748b')} onClick={() => addTo('split_rows', { label: '', amount: '' })}>+ Add sub-head</button>
              </>
            )}
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>Opening paragraphs</h3>
            <div style={{ ...s.muted, marginBottom: 8 }}>"Draft from details" writes a starting text from the figures above. Edit it freely.</div>
            <div style={s.row}><button type="button" style={s.small('#64748b')} onClick={() => useDraft('para1')}>Draft paragraph 1</button></div>
            <div style={{ marginTop: 8 }}>{area('para1', 'Paragraph 1 - approval, fund received, dates', 5)}</div>
            <div style={{ ...s.row, marginTop: 12 }}><button type="button" style={s.small('#64748b')} onClick={() => useDraft('para2')}>Draft paragraph 2</button></div>
            <div style={{ marginTop: 8 }}>{area('para2', "Paragraph 2 - coordinator's request", 4)}</div>
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>Account codes</h3>
            <div style={s.grid2}>
              <div>
                <label style={s.label}>Start from a preset</label>
                <select style={s.input} value={form.code_preset} onChange={pickPreset}>
                  <option value="">- choose -</option>
                  {Object.entries(cfg.codePresets).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
                </select>
              </div>
              {sel('Coordinator fee in the code table', form.coord_layout, set('coord_layout'), LAYOUTS)}
            </div>
            <div style={{ ...s.grid2, marginTop: 12 }}>
              <div><label style={s.label}>Univ OH code</label><input style={s.input} value={form.codes.univ} onChange={setCode('univ')} /></div>
              <div><label style={s.label}>CSRC OH code</label><input style={s.input} value={form.codes.csrc} onChange={setCode('csrc')} /></div>
              <div><label style={s.label}>Dept. / Centre OH code</label><input style={s.input} value={form.codes.dept} onChange={setCode('dept')} /></div>
              <div><label style={s.label}>Coordinator fee code</label><input style={s.input} value={form.codes.coord} onChange={setCode('coord')} /></div>
              <div><label style={s.label}>GST code</label><input style={s.input} value={form.codes.gst} onChange={setCode('gst')} /></div>
            </div>
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>Register entry and addressee</h3>
            <div style={s.grid2}>
              {txt('reg_volume', 'Training Sanction Register - Volume *', { placeholder: 'IV' })}
              {txt('reg_sl_no', 'Sl. No. *')}
              {txt('reg_page', 'Page No. *')}
            </div>
            <div style={{ marginTop: 12 }}>
              {area('to_block', '"To" address (one line per row)', 5, { placeholder: 'The HOD,\nDepartment of Mining Engineering,\nCEG Campus,\nAnna University,\nChennai - 600 025.' })}
            </div>
            <div style={{ marginTop: 12 }}>
              {area('copy_to', '"Copy to" (one per line, leave blank for: coordinator, CSRC File Copy, Bill)', 3)}
            </div>
          </div>

          <div style={s.card}>
            <h3 style={{ marginTop: 0 }}>Calculation preview</h3>
            {!preview && <div style={s.muted}>Fill in the fund details to see the figures.</div>}
            {preview?.error && <div style={{ ...s.muted, color: '#b45309' }}>{preview.error}</div>}
            {c && (
              <table style={{ borderCollapse: 'collapse' }}>
                <tbody>
                  {calcRows.map(([l, v]) => (
                    <tr key={l}>
                      <td style={{ ...s.td, padding: '4px 20px 4px 0', whiteSpace: 'pre' }}>{l}</td>
                      <td style={{ ...s.td, padding: '4px 0', fontWeight: 600 }}>{typeof v === 'number' ? inr(v) : v}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div style={s.row}>
            <button style={s.btn('#16a34a')} disabled={busy}>{busy ? 'Saving…' : editingId ? 'Save changes' : 'Save proceeding'}</button>
            <button type="button" style={s.btn('#64748b')} onClick={cancel}>Cancel</button>
          </div>
        </form>
      )}

      {!form && (
        <>
          <div style={{ ...s.row, justifyContent: 'space-between', marginBottom: 10 }}>
            <input style={{ ...s.filter, minWidth: 260 }} placeholder="Search number or programme…" value={q} onChange={(e) => setQ(e.target.value)} />
            <span style={s.muted}>{shown.length} proceeding(s) · {inr(totalSanctioned)} sanctioned</span>
          </div>
          <div style={{ ...s.card, padding: 0, overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead><tr>
                {['Proceeding No.', 'Dated', 'Programme', 'Sanctioned', 'Prepared by', 'Actions'].map((h) => <th key={h} style={s.th}>{h}</th>)}
              </tr></thead>
              <tbody>
                {shown.length === 0 && <tr><td style={s.td} colSpan={6}>No proceedings yet.</td></tr>}
                {shown.map((r) => (
                  <tr key={r.id}>
                    <td style={s.td}><b>{r.serial_no}/CSRC/Training/{r.proceeding_year}</b></td>
                    <td style={s.td}>{fmtDate(r.proceeding_date)}</td>
                    <td style={s.td}>{r.title}</td>
                    <td style={s.td}>{inr(r.sanction_amount)}</td>
                    <td style={s.td}>{r.created_by_name}</td>
                    <td style={s.td}>
                      <div style={s.row}>
                        <button style={s.small()} onClick={() => openPdf(r.id)}>PDF</button>
                        {canEdit && <button style={s.small('#16a34a')} onClick={() => complete(r)}>Mark completed</button>}
                        {canEdit && <button style={s.small('#d97706')} onClick={() => startEdit(r.id)}>Edit</button>}
                        {canEdit && <button style={s.small('#dc2626')} onClick={() => remove(r)}>Delete</button>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}