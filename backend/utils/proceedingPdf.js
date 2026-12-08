const PDFDocument = require('pdfkit');
const fs = require('fs');
const cfg = require('../config/proceedingConfig');
const { inr, rs, inWords, dmy, pctStr, feeLabel, buildItems } = require('./proceedingCalc');

const H = 'Helvetica', HB = 'Helvetica-Bold', FS = 10.5, M = 56;

module.exports = function proceedingPdf(row) {
  const p = row.payload;
  const c = row.computed;
  const no = `${row.serial_no}/CSRC/Training/${row.proceeding_year}`;
  const kind = p.programme_kind || 'Training Programme';

  const doc = new PDFDocument({
    size: 'A4', margins: { top: 46, bottom: 46, left: M, right: M },
    info: { Title: `Proceedings No. ${no}` },
  });
  const W = doc.page.width - M * 2;
  const limit = () => doc.page.height - doc.page.margins.bottom;
  const ensure = (h) => { if (doc.y + h > limit()) doc.addPage(); };

  const para = (t, o = {}) => {
    doc.font(H).fontSize(FS).text(t, M, doc.y, { width: W, align: 'justify', lineGap: 2, indent: o.indent || 0 });
    doc.moveDown(0.7);
  };

  // label at lx, wrapped text at tx
  const hang = (label, t, lx, tx) => {
    const w = M + W - tx;
    doc.font(H).fontSize(FS);
    ensure(doc.heightOfString(t, { width: w, lineGap: 2 }));
    const y = doc.y;
    if (label) doc.font(HB).text(label, lx, y, { width: tx - lx - 4, lineBreak: false });
    doc.font(H).text(t, tx, y, { width: w, align: 'left', lineGap: 2 });
    doc.x = M;
    doc.moveDown(0.5);
  };

  // simple bordered table; rows: { cells, bold, indent, align }
  const table = (cols, rows, fs = FS - 0.5) => {
    const pad = 5;
    doc.lineWidth(0.6).strokeColor('#000').fillColor('#000');
    rows.forEach((r) => {
      const font = r.bold ? HB : H;
      doc.font(font).fontSize(fs);
      const ind = r.indent || 0;
      const heights = r.cells.map((t, i) =>
        doc.heightOfString(String(t ?? ''), { width: cols[i] - pad * 2 - (i === 0 ? ind : 0) }));
      const h = Math.max(...heights) + pad * 2;
      ensure(h);
      const y = doc.y;
      let x = M;
      r.cells.forEach((t, i) => {
        doc.rect(x, y, cols[i], h).stroke();
        const off = i === 0 ? ind : 0;
        doc.font(font).fontSize(fs).text(String(t ?? ''), x + pad + off, y + pad,
          { width: cols[i] - pad * 2 - off, align: (r.align && r.align[i]) || 'left' });
        x += cols[i];
      });
      doc.y = y + h;
    });
    doc.x = M;
    doc.moveDown(0.8);
  };

  /* ── letterhead ── */
  const top = doc.y;
  const LOGO = 58, GAP = 10;
  const hasLogo = fs.existsSync(cfg.LOGO_PATH);
  if (hasLogo) doc.image(cfg.LOGO_PATH, M, top, { fit: [LOGO, LOGO], align: 'left', valign: 'center' });

  const tx = hasLogo ? M + LOGO + GAP : M;     // text sits in the space right of the logo
  const tw = W - (tx - M);
  const ty = top + (hasLogo ? 10 : 0);         // text block is ~37pt tall, logo 58pt, so ~10pt drop centres it
  doc.font(HB).fontSize(11).text(cfg.LETTERHEAD[0], tx, ty, { width: tw, align: 'center' });
  doc.font(H).fontSize(10).text(cfg.LETTERHEAD[1], tx, doc.y, { width: tw, align: 'center' });
  doc.font(HB).fontSize(10).text(cfg.LETTERHEAD[2], tx, doc.y, { width: tw, align: 'center' });
  doc.x = M;
  doc.y = Math.max(doc.y, top + LOGO);
  doc.moveDown(0.8);
  
  const y0 = doc.y;
  doc.font(HB).fontSize(FS).text(`PROCEEDINGS NO. ${no}`, M, y0, { width: W * 0.65, align: 'left' });
  doc.text(`DATED: ${dmy(p.proceeding_date)}`, M + W * 0.65, y0, { width: W * 0.35, align: 'right' });
  doc.x = M; doc.y = y0 + 24;

  /* ── Sub / Ref ── */
  const org = p.org_short ? ` – ${p.org_short}` : '';
  hang('Sub :', `CSRC${org} – “${p.programme_title}” by ${p.coordinator_line} – Transfer of fund – Sanction Accorded.`, 96, 140);

  const refs = (p.refs || []).map((x) => String(x).trim()).filter(Boolean);
  (refs.length ? refs : cfg.DEFAULT_REFS).forEach((r, i) => hang(i === 0 ? 'Ref :' : '', `${i + 1}. ${r}`, 96, 140));
  doc.moveDown(0.3);
  doc.font(H).fontSize(9).text('*****', M, doc.y, { width: W, align: 'center' });
  doc.moveDown(0.8);

  /* ── narrative ── */
  [p.para1, p.para2].forEach((t) =>
    String(t || '').split(/\n+/).filter((x) => x.trim()).forEach((x) => para(x.trim(), { indent: 30 })));

  /* ── batch-wise table (revenue share only) ── */
  if (c.fund_type === 'revenue_share') {
    const share = pctStr(c.share_pct), rest = pctStr(100 - c.share_pct), dt = pctStr(c.partner_tds_pct);
    const v = (n) => (n ? `${inr(n)}/-` : '-');
    const al = ['left', 'right', 'right', 'right', 'right', 'right', 'right'];
    const head = [
      'Batch', 'Amount Received (Rs.)',
      `${p.rs_payer} released the ${rest}% share to ${p.rs_partner} after deducting TDS @ ${dt}% (Rs.)`,
      `GST paid by ${p.rs_payer} for the ${share}% share to AU (Rs.)`,
      `AU ${share}% on base fee after deducting TDS (Rs.)`, 'TDS (Rs.)', `${p.rs_partner} TDS ${dt}% (Rs.)`,
    ];
    const rows = [{ cells: head, bold: true, align: ['left', 'center', 'center', 'center', 'center', 'center', 'center'] }];
    c.batches.forEach((b) => rows.push({ cells: [b.name, v(b.received), v(b.released), v(b.gst_au), v(b.au_share), '-', v(b.partner_tds)], align: al }));
    const t = c.batch_totals;
    rows.push({ cells: ['Total', v(t.received), v(t.released), v(t.gst_au), v(t.au_share), '-', v(t.partner_tds)], bold: true, align: al });
    table([100, 66, 74, 66, 66, 50, 61], rows, 8);
  }

  /* ── sanction sentence ── */
  const what = c.fund_type === 'revenue_share'
    ? 'Coordinator fee and'
    : `${feeLabel(p)} ${c.gst > 0 ? 'including GST amount and' : 'and'}`;
  para(`Accordingly, and as per the powers delegated in the reference first cited above, sanction is hereby accorded to the ${p.dept_label} for a sum of ${rs(c.received)} (${inWords(c.received)}) being the ${what} overhead charges to the respective head of accounts as detailed below:`, { indent: 30 });

  /* ── distribution table ── */
  const fee = feeLabel(p);
  const e = pctStr(c.oh_pct / 3);
  let n = 0;
  const nx = () => `${++n}.`;
  const dist = [];
  const add = (label, amt, o = {}) => dist.push({ cells: [label, amt], bold: o.bold, indent: o.indent, align: ['left', 'right'] });

  if (c.fund_type === 'revenue_share') {
    add(`Amount received from the ${p.dept_label}`, rs(c.received), { bold: true });
  } else if (c.fund_type === 'tds_deducted') {
    add(`${nx()} ${fee} Received`, rs(c.received));
    add(`${nx()} Add: TDS`, rs(c.tds));
    add(`${nx()} Total ${fee} Amount`, rs(c.total), { bold: true });
    if (c.gst) add(`${nx()} Less: GST to GoI @ ${c.gst_rate}%`, rs(c.gst));
    add(`${nx()} Less: TDS`, rs(c.tds));
    add(`${nx()} Available Fund for Distribution`, rs(c.available));
  } else {
    add(`${nx()} ${fee} Received`, rs(c.received));
    if (c.gst) add(`${nx()} Less: GST to GoI @ ${c.gst_rate}%`, rs(c.gst));
    add(`${nx()} Available Fund for Distribution`, rs(c.available));
  }
  add(`${nx()} Overhead Charges (@ ${pctStr(c.oh_pct)}% - ${rs(c.oh_total)})`, '', { bold: true });
  add(`i. The Registrar A/c (${e}%)`, rs(c.oh.univ), { indent: 14 });
  add(`ii. The ${p.dept_label} (${e}%)`, rs(c.oh.dept), { indent: 14 });
  add(`iii. CSRC Revenue A/c (${e}%)`, rs(c.oh.csrc), { indent: 14 });
  const coordLabel = `${nx()} Coordinator fee for the conduct of ${kind} (@ ${pctStr(c.coord_pct)}%)`;
  if (c.split) {
    add(coordLabel, `(${rs(c.coordinator)})`, { bold: true });
    c.split.forEach((r, i) => add(`${String.fromCharCode(97 + i)}) ${r.label}`, rs(r.amount), { indent: 14 }));
  } else {
    add(coordLabel, rs(c.coordinator), { bold: true });
  }
  table([W - 130, 130], dist);

  /* ── further sanction ── */
  ensure(60);
  para('Further sanction is hereby accorded for the following:', { gap: 0.5 });
  buildItems(p, c).forEach((t, i) => hang(`${i + 1}.`, t, M + 14, M + 36));
  doc.moveDown(0.3);

  const layout = p.coord_layout || 'separate';
  para(`The expenditure is debitable from the CSRC Consultancy Account under the Head ${cfg.MAJOR_HEAD_BANK}${layout === 'same' ? '' : ` and ${cfg.MAJOR_HEAD_ADMIN}`}.`, { indent: 30 });

  /* ── uniform code tables ── */
  const cols = [W * 0.27, W * 0.2, W * 0.33, W * 0.2];
  const al4 = ['left', 'left', 'left', 'right'];
  const head4 = { cells: ['Head of Account', 'Uniform Codes', 'Purpose', 'Amount (Rs.)'], bold: true, align: al4 };
  const line = (h, code, purpose, amt, bold) => ({ cells: [h, code || '', purpose, rs(amt)], bold, align: al4 });
  const k = p.codes || {};
  const rows = [
    head4,
    line(cfg.MAJOR_HEAD_BANK, k.univ, 'Univ OH', c.oh.univ),
    line('', k.csrc, 'CSRC OH', c.oh.csrc),
    line('', k.dept, 'Dept. / Centre OH', c.oh.dept),
  ];
  let total = c.oh_total;
  if (c.gst) { rows.push(line('', k.gst, 'GST (via SCC)', c.gst)); total += c.gst; }
  if (layout === 'same') { rows.push(line('', k.coord, 'Coordinator Fee', c.coordinator)); total += c.coordinator; }
  if (layout !== 'separate') rows.push({ cells: ['', '', 'Total', rs(total)], bold: true, align: al4 });
  table(cols, rows);
  if (layout === 'separate') table(cols, [head4, line(cfg.MAJOR_HEAD_ADMIN, k.coord, 'Coordinator fee', c.coordinator)]);

  /* ── register entry, signature, To / Copy ── */
  para(`Necessary entries about the sanction have been made in the Training Sanction Register Volume ${p.reg_volume} vide Sl. No.${p.reg_sl_no} at Page No.${p.reg_page}.`);

  ensure(120);
  doc.moveDown(2.5);
  doc.font(HB).fontSize(FS).text('DIRECTOR', M, doc.y, { width: W, align: 'right' });
  doc.moveDown(1);

  const toLines = String(p.to_block || '').split('\n').map((x) => x.trim()).filter(Boolean);
  if (toLines.length) {
    ensure(20 + toLines.length * 14);
    doc.font(HB).fontSize(FS).text('To', M, doc.y);
    toLines.forEach((l) => doc.font(H).text(l, M, doc.y));
    doc.moveDown(0.8);
  }

  const copy = String(p.copy_to || '').split('\n').map((x) => x.trim()).filter(Boolean);
  const copies = copy.length ? copy : [p.coordinator_line, 'CSRC File Copy.', 'Bill.'];
  ensure(20 + copies.length * 14);
  doc.font(HB).fontSize(FS).text('Copy to:', M, doc.y);
  copies.forEach((l, i) => hang(`${i + 1}.`, l, M + 14, M + 36));

  doc.end();
  return doc;
};