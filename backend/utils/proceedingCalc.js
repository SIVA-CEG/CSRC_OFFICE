const cfg = require('../config/proceedingConfig');

function bad(m) { const e = new Error(m); e.status = 400; throw e; }
const R = (n) => Math.round(Number(n) || 0);
const num = (v, d) => (v === '' || v == null || Number.isNaN(Number(v)) ? d : Number(v));

/* ───────── formatting ───────── */
function inr(n) {
  n = Math.round(Number(n) || 0);
  const neg = n < 0;
  let str = String(Math.abs(n));
  if (str.length > 3) {
    const last = str.slice(-3);
    const rest = str.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    str = `${rest},${last}`;
  }
  return (neg ? '-' : '') + str;
}
const rs = (n) => `Rs.${inr(n)}/-`;
const pctStr = (x) => String(+Number(x).toFixed(2));
const dmy = (d) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || '');
  return m ? `${m[3]}.${m[2]}.${m[1]}` : '';
};
const feeLabel = (p) => `${String(p.programme_kind || 'Training Programme').split(' ')[0]} fee`;

/* ───────── Indian number to words ───────── */
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve',
  'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
const two = (n) => (n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ` ${ONES[n % 10]}` : ''));
const three = (n) => {
  const h = Math.floor(n / 100), r = n % 100, out = [];
  if (h) out.push(`${ONES[h]} Hundred`);
  if (r) out.push((h ? 'and ' : '') + two(r));
  return out.join(' ');
};
function inWords(amount) {
  let n = Math.round(Number(amount) || 0);
  if (n <= 0) return 'Rupees Zero Only';
  const crore = Math.floor(n / 1e7); n %= 1e7;
  const lakh = Math.floor(n / 1e5); n %= 1e5;
  const th = Math.floor(n / 1e3); n %= 1e3;
  const parts = [];
  if (crore) parts.push(`${three(crore)} Crore${crore > 1 ? 's' : ''}`);
  if (lakh) parts.push(`${two(lakh)} Lakh${lakh > 1 ? 's' : ''}`);
  if (th) parts.push(`${two(th)} Thousand`);
  if (n) parts.push(three(n));
  return `Rupees ${parts.join(' ')} Only`;
}

/* ───────── validation of the typed fields ───────── */
function validate(p) {
  const need = (v, m) => { if (!String(v ?? '').trim()) bad(m); };
  need(p.serial_no, 'Proceeding No. is required');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.proceeding_date || '')) bad('Proceeding date is required');
  need(p.programme_title, 'Programme title is required');
  need(p.dept_label, 'Department / Centre (the sanction is accorded to) is required');
  need(p.coordinator_line, 'Coordinator name and designation is required');
  need(p.reg_volume, 'Training Sanction Register volume is required');
  need(p.reg_sl_no, 'Training Sanction Register Sl. No. is required');
  need(p.reg_page, 'Training Sanction Register page no. is required');
  if (p.coordinator_mode === 'transfer_bank') {
    need(p.payee_name, 'Payee name is required for bank transfer');
    need(p.payee_ac_no, 'Payee account number is required for bank transfer');
  }
  if (p.fund_type === 'revenue_share') {
    need(p.rs_payer, 'Enter the short name of the department that released the money (e.g. CASR)');
    need(p.rs_partner, 'Enter the short name of the partner (e.g. DUMS)');
  }
}

/* ───────── the calculation ───────── */
function compute(p) {
  const type = p.fund_type;
  if (!['tds_deducted', 'gst_inclusive', 'revenue_share'].includes(type)) bad('Choose a fund type');
  const ohPct = num(p.oh_percent, 30);
  if (!(ohPct > 0 && ohPct < 100)) bad('Overhead % must be between 0 and 100');

  const c = {
    fund_type: type, gst_rate: 0, gst: 0, tds: 0, total: null, received: 0, available: 0,
    oh_pct: ohPct, coord_pct: +(100 - ohPct).toFixed(2),
  };

  if (type === 'revenue_share') {
    const share = num(p.share_percent, 10), dt = num(p.partner_tds_percent, 2), g = num(p.gst_rate, 18);
    if (!(share > 0 && share < 100)) bad('Share % must be between 0 and 100');
    const list = (p.batches || []).filter((b) => b && (String(b.name || '').trim() || num(b.received, 0)));
    if (!list.length) bad('Add at least one batch');
    c.share_pct = share; c.partner_tds_pct = dt; c.gst_rate = g;
    c.batches = list.map((b) => {
      const name = String(b.name || '').trim();
      if (!name) bad('Every batch needs a name');
      const rec = R(b.received);
      if (rec <= 0) bad(`Enter the amount received for "${name}"`);
      const base = (rec * 100) / (100 + g);
      const au = (base * share) / 100;
      const partner = base - au;
      return {
        name, received: rec,
        released: R(partner - (partner * dt) / 100 + (partner * g) / 100),
        gst_au: R((au * g) / 100),
        au_share: R(au),
        partner_tds: R((partner * dt) / 100),
      };
    });
    const sum = (k) => c.batches.reduce((a, b) => a + b[k], 0);
    c.batch_totals = {
      received: sum('received'), released: sum('released'), gst_au: sum('gst_au'),
      au_share: sum('au_share'), partner_tds: sum('partner_tds'),
    };
    c.received = c.batch_totals.au_share;
    c.available = c.received;                 // GST is paid by the department, nothing to deduct here
  } else {
    const g = num(p.gst_rate, 18);
    const bank = R(p.amount_received);
    if (bank <= 0) bad('Enter the amount received');
    c.gst_rate = g;
    if (type === 'tds_deducted') {
      c.tds = R(p.tds_amount);
      if (c.tds <= 0) bad('Enter the TDS amount');
      c.total = bank + c.tds;
      c.gst = R((c.total * g) / (100 + g));
    } else {
      c.gst = R((bank * g) / (100 + g));
    }
    c.received = bank;
    c.available = bank - c.gst;
    if (c.available <= 0) bad('Amount is too small after GST');
  }

  c.oh_total = R((c.available * ohPct) / 100);
  const each = R(c.oh_total / 3);
  c.oh = { univ: each, dept: each, csrc: c.oh_total - 2 * each };
  c.coordinator = c.available - c.oh_total;

  c.split = null;
  if (p.split_mode === 'split') {
    const rows = (p.split_rows || []).filter((r) => r && (String(r.label || '').trim() || num(r.amount, 0)));
    if (!rows.length) bad('Add the coordinator fee sub-heads, or choose "Single amount"');
    c.split = rows.map((r) => {
      const label = String(r.label || '').trim();
      if (!label) bad('Every coordinator fee sub-head needs a description');
      const amount = R(r.amount);
      if (amount <= 0) bad(`Enter the amount for "${label}"`);
      return { label, amount };
    });
    const t = c.split.reduce((a, r) => a + r.amount, 0);
    if (t !== c.coordinator) bad(`Sub-heads add up to Rs.${inr(t)} but the coordinator fee is Rs.${inr(c.coordinator)}`);
  }

  c.sanction_amount = c.received;
  return c;
}

/* ───────── draft paragraphs (assistant can edit them) ───────── */
function suggest(p, c) {
  const kind = String(p.programme_kind || 'Training Programme').toLowerCase();
  const title = p.programme_title || '…';
  const dept = p.dept_label || 'Department';
  const coord = String(p.coordinator_line || '').split(',')[0].trim() || 'the Co-ordinator';
  const when = p.conducted_from && p.conducted_to
    ? ` during the period from ${dmy(p.conducted_from)} to ${dmy(p.conducted_to)}` : '';
  let para1;
  if (c.fund_type === 'revenue_share') {
    para1 = `The ${dept}, Anna University has conducted “${title}”${when}. The revenue generated has been shared as per the agreement and the amount of ${rs(c.received)} (${inWords(c.received)}) has been credited into the CSRC Consultancy account. The batch-wise distribution of the amount is given below.`;
  } else {
    const paid = c.fund_type === 'tds_deducted'
      ? `The funding agency has released ${rs(c.received)} (${inWords(c.received)}) after deducting the TDS amount of ${rs(c.tds)} (${inWords(c.tds)}) into the CSRC Consultancy A/c.`
      : `The fee of ${rs(c.received)} (${inWords(c.received)}) has been received from the participants into the CSRC Consultancy A/c.`;
    para1 = `The ${dept}, Anna University has obtained Convener Committee’s approval for conducting “${title}”. ${paid} The ${kind} has been conducted${when}.`;
  }
  const para2 = `In this connection, ${coord}, Co-ordinator of the ${kind}, has requested to accord administrative sanction for the above amount of ${rs(c.received)} (${inWords(c.received)}) after deducting the overhead charges${c.gst > 0 ? ' and GST amount' : ''} as per CSRC norms.`;
  return { para1, para2 };
}

/* ───────── "Further sanction is hereby accorded" items ───────── */
function buildItems(p, c) {
  const A = cfg.ACCOUNTS;
  const kind = String(p.programme_kind || 'Training Programme').toLowerCase();
  const e = pctStr(c.oh_pct / 3);
  const w = (n) => `${rs(n)} (${inWords(n)})`;
  const transfer = p.coordinator_mode === 'transfer_bank';
  const acct = `${p.payee_name} (A/c No.${p.payee_ac_no}${p.payee_ifsc ? `, IFSC Code: ${p.payee_ifsc}` : ''})`;
  const items = [];

  items.push(`To transfer an amount of ${w(c.oh.univ)} as overhead charges (${e}%) to the Registrar General Fund A/c. No. ${A.registrarGeneralFund}.`);
  items.push(transfer
    ? `To transfer an amount of ${w(c.oh.dept)} as the ${p.dept_label} overhead charges (${e}%) to the ${acct}.`
    : `To retain an amount of ${w(c.oh.dept)} as the ${p.dept_label} overhead charges (${e}%) at the CSRC Revenue A/c. No. ${A.csrcRevenue}.`);
  items.push(`To retain an amount of ${w(c.oh.csrc)} as CSRC’s overhead charges (${e}%) at the CSRC Revenue A/c. No. ${A.csrcRevenue}.`);
  items.push(transfer
    ? `To transfer an amount of ${w(c.coordinator)} as the Coordinator fee (${pctStr(c.coord_pct)}%) to the ${acct}, towards the conduct of the above said ${kind}.`
    : `The ${p.dept_label} to claim an amount not exceeding ${w(c.coordinator)} as the Coordinator fee (${pctStr(c.coord_pct)}%) towards the expenses incurred for the conduct of above said ${kind}.`);
  if (c.gst > 0) {
    items.push(`To transfer the GST amount ${w(c.gst)} from CSRC Consultancy A/c No.${A.consultancy} to the Registrar, Anna University (SCC) A/c No.${A.registrarScc} towards the payment of GST to GOI.`);
  }
  return items;
}

module.exports = { compute, validate, suggest, buildItems, inr, rs, inWords, dmy, pctStr, feeLabel };