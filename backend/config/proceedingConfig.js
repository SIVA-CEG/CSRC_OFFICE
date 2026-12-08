// Fixed office data lives here, not in the form.
const path = require('path');
module.exports = {
   LOGO_PATH: path.join(__dirname, '..', 'assets', 'anna-university-logo.png'),
  // Only these roles can create / edit / delete. Other training roles get read-only access.
  EDIT_ROLES: ['assistant'],

  LETTERHEAD: [
    'CENTRE FOR SPONSORED RESEARCH AND CONSULTANCY',
    '(FORMERLY CENTRE FOR TECHNOLOGY DEVELOPMENT AND TRANSFER)',
    'ANNA UNIVERSITY, CHENNAI 600 025',
  ],

  ACCOUNTS: {
    consultancy: '37614464781',
    registrarScc: '43377235184',
    registrarGeneralFund: '10496976639',
    csrcRevenue: '31687782892',
  },

  MAJOR_HEAD_BANK: 'Current Assets-Bank',
  MAJOR_HEAD_ADMIN: 'Administrative and General Expenses',

  DEFAULT_REFS: ['Syndicate Resolution No.172.5.2 dt: 28.12.2005.'],

  FUND_TYPES: [
    ['tds_deducted', 'Sponsor paid after deducting TDS (e.g. NLC)'],
    ['gst_inclusive', 'Fee received including GST (e.g. Siemens internship)'],
    ['revenue_share', 'Revenue share with batch-wise table (e.g. CASR RPTO)'],
  ],
  PROGRAMME_KINDS: ['Training Programme', 'Internship Programme', 'Workshop', 'Course'],
  GST_RATES: [18, 12, 5, 0],

  // Presets copied from the three scans. Every code stays editable on the form.
  CODE_PRESETS: {
    nlc_2025: {
      label: '2025 format (4-28-13-95 / 2-28-13-47)',
      codes: { univ: '4-28-13-95', csrc: '4-28-13-95', dept: '4-28-13-95', gst: '4-28-13-95', coord: '2-28-13-47' },
      coord_layout: 'separate',
    },
    siemens_2026: {
      label: '2026 - Siemens format (coordinator fee not in table)',
      codes: { univ: '4-56-19-95-01', csrc: '4-57-13-95-01', dept: '4-57-13-95-01', gst: '', coord: '' },
      coord_layout: 'omit',
    },
    casr_2026: {
      label: '2026 - CASR format (Dept OH 4-29-12-95-03)',
      codes: { univ: '4-56-19-95-01', csrc: '4-57-13-95-01', dept: '4-29-12-95-03', gst: '', coord: '4-29-12-95-03' },
      coord_layout: 'same',
    },
  },
};