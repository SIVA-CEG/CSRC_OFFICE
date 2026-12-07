import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import FilterBar from '../../src_consultancy/components/FilterBar';
import { get } from '../api';
import { s, day, money } from '../ui';

const TITLES = { pending: 'Submitted Forms', received: 'Proceedings', completed: 'Completed', rejected: 'Rejected Forms' };

function List({ status }) {
  const [filters, setFilters] = useState({});
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let stale = false;
    const params = new URLSearchParams({ status, page, pageSize: 20 });
    if (filters.q) params.set('q', filters.q);
    if (filters.fromDate) params.set('from', filters.fromDate);
    if (filters.toDate) params.set('to', filters.toDate);
    const timer = setTimeout(() => {
      get(`/office/acceptances?${params}`)
        .then((d) => { if (!stale) { setData(d); setError(''); } })
        .catch((e) => { if (!stale) setError(e.message); });
    }, 300);
    return () => { stale = true; clearTimeout(timer); };
  }, [status, page, filters]);

  const pages = data ? Math.max(Math.ceil(data.total / data.pageSize), 1) : 1;

  return (
    <>
      <h1 style={s.h1}>{TITLES[status] || 'Forms'}</h1>
      <FilterBar filters={filters} onChange={(f) => { setFilters(f); setPage(1); }} />
      {error && <div style={s.error}>{error}</div>}
      <div style={s.card}>
        {!data ? 'Loading…' : data.items.length === 0 ? 'No forms found.' : (
          <table style={s.table}>
            <thead><tr>{['Acceptance ID', 'Department', 'Submitted', 'Works', 'Amount', 'Proceedings No', ''].map((h, i) => <th key={i} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>
              {data.items.map((a) => (
                <tr key={a.id}>
                  <td style={s.td}><b>{a.acceptance_code}</b></td>
                  <td style={s.td}>{a.department_name}<br /><small>{a.campus}</small></td>
                  <td style={s.td}>{day(a.submitted_at)}</td>
                  <td style={s.td}>{a.works_count}</td>
                  <td style={s.td}>{money(a.total_received)}</td>
                  <td style={s.td}>{a.proceedings_no || '—'}</td>
                  <td style={s.td}><Link to={`/testing-office/form/${a.id}`}>Open</Link></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      <div style={s.row}>
        <button style={s.btn('#64748b')} disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</button>
        <span style={{ fontSize: 13 }}>Page {page} of {pages}</span>
        <button style={s.btn('#64748b')} disabled={page >= pages} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </>
  );
}

// key resets filters and page when the sidebar tab changes
export default function FormsList() {
  const { status } = useParams();
  return <List key={status} status={status} />;
}
