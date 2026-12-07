import React from 'react';
import { s } from '../ui';

export default function Pager({ page, total, pageSize, onPage }) {
  const pages = Math.max(Math.ceil((total || 0) / pageSize), 1);
  return (
    <div style={s.row}>
      <button style={s.btn('#64748b')} disabled={page <= 1} onClick={() => onPage(page - 1)}>Previous</button>
      <span style={{ fontSize: 13 }}>Page {page} of {pages} · {total || 0} records</span>
      <button style={s.btn('#64748b')} disabled={page >= pages} onClick={() => onPage(page + 1)}>Next</button>
    </div>
  );
}
