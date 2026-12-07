import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { get } from '../api';
import { s, day, money } from '../ui';

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { get('/office/dashboard').then(setData).catch((e) => setError(e.message)); }, []);

  if (error) return <div style={s.error}>{error}</div>;
  if (!data) return <div>Loading…</div>;

  const { counts, totals, awaiting } = data;
  const tiles = [
    ['Pending', counts.pending], ['Received', counts.received], ['Completed', counts.completed], ['Rejected', counts.rejected],
    ['Testing charges (FY)', money(totals.charges)], ['Staff remuneration (FY)', money(totals.remuneration)],
  ];

  return (
    <>
      <h1 style={s.h1}>Dashboard · FY {data.fy}</h1>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 14, marginBottom: 16 }}>
        {tiles.map(([label, value]) => (
          <div key={label} style={{ ...s.card, marginBottom: 0 }}>
            <div style={{ fontSize: 11.5, color: '#64748b', fontWeight: 700 }}>{label}</div>
            <div style={{ fontSize: 22, fontWeight: 800, color: '#1e1b3a' }}>{value}</div>
          </div>
        ))}
      </div>
      <div style={s.card}>
        <h2 style={s.h2}>Oldest pending forms ({awaiting.overdue_count} older than {awaiting.overdue_days} days)</h2>
        {awaiting.items.length === 0 ? <div style={{ fontSize: 13 }}>Nothing is waiting.</div> : (
          <table style={s.table}>
            <thead><tr>{['Acceptance ID', 'Department', 'Submitted', 'Age'].map((h) => <th key={h} style={s.th}>{h}</th>)}</tr></thead>
            <tbody>
              {awaiting.items.map((a) => (
                <tr key={a.id}>
                  <td style={s.td}><Link to={`/testing-office/form/${a.id}`}>{a.acceptance_code}</Link></td>
                  <td style={s.td}>{a.department_name}<br /><small>{a.campus}</small></td>
                  <td style={s.td}>{day(a.submitted_at)}</td>
                  <td style={s.td}>{a.age_days} d</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </>
  );
}
