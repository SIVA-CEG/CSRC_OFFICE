import React from 'react';
import { NavLink, Navigate, Outlet, useNavigate } from 'react-router-dom';
import { getAuth, logout } from '../api';
import { s } from '../ui';

const LINKS = [
  ['/testing-office', '🏠 Dashboard'],
  ['/testing-office/forms/pending', '📥 Submitted Forms'],
  ['/testing-office/forms/received', '🧾 Proceedings'],
  ['/testing-office/forms/completed', '✅ Completed'],
  ['/testing-office/forms/rejected', '⛔ Rejected Forms'],
  ['/testing-office/works', '🧪 Overall Works'],
  ['/testing-office/departments', '🏛️ Departments'],
  ['/testing-office/staff', '👥 Staff'],
  ['/testing-office/reports', '📊 Reports'],
];

export default function Layout() {
  const navigate = useNavigate();
  const auth = getAuth();
  if (!auth?.token) return <Navigate to="/testing-login" replace />;

  const signOut = () => { logout(); navigate('/testing-login'); };

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(180deg,#eef4ff,#fafbff)', fontFamily: "'Plus Jakarta Sans', sans-serif" }}>
      <style>{'@media print { aside, header, .no-print { display: none !important; } }'}</style>
      <aside style={{ width: 230, flexShrink: 0, background: 'rgba(255,255,255,0.8)', borderRight: '1px solid #e2e8f0', padding: 16 }}>
        <div style={{ ...s.h2, fontSize: 16 }}>🧪 CSRC Testing</div>
        {LINKS.map(([to, label]) => (
          <NavLink key={to} to={to} end style={({ isActive }) => ({
            display: 'block', padding: '10px 12px', borderRadius: 10, fontSize: 13, fontWeight: 700, textDecoration: 'none', marginBottom: 4,
            color: isActive ? '#fff' : '#475569', background: isActive ? 'linear-gradient(120deg,#0f766e,#14b8a6)' : 'transparent',
          })}>{label}</NavLink>
        ))}
      </aside>
      <div style={{ flex: 1, minWidth: 0 }}>
        <header style={{ ...s.row, justifyContent: 'flex-end', padding: '14px 28px', background: '#fff', borderBottom: '1px solid #e2e8f0' }}>
          <span style={s.badge('received')}>{auth.user.role.replace('_', ' ')}</span>
          <span style={{ fontSize: 13, fontWeight: 700 }}>{auth.user.name}</span>
          <button style={s.btn('#1e293b')} onClick={signOut}>Logout</button>
        </header>
        <main style={{ padding: '24px 28px' }}><Outlet /></main>
      </div>
    </div>
  );
}
