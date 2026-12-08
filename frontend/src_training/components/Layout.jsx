import { NavLink, Outlet, Navigate, useNavigate } from 'react-router-dom';

const links = [
  ['/training-office', 'Dashboard', true],
  ['/training-office/trainings', 'Trainings'],
  ['/training-office/registrations', 'Registrations'],
  ['/training-office/refunds', 'Refunds'],
  ['/training-office/proceedings', 'Proceedings'],
  ['/training-office/completed-proceedings', 'Completed Proceedings'],
  ['/training-office/verify', 'Verify Ticket'],
];

export default function TrainingLayout() {
  const nav = useNavigate();
  if (!localStorage.getItem('trg_office_token')) return <Navigate to="/training-login" replace />;
  const user = JSON.parse(localStorage.getItem('trg_office_user') || '{}');

  const logout = () => {
    localStorage.removeItem('trg_office_token');
    localStorage.removeItem('trg_office_user');
    nav('/training-login');
  };

  const item = (isActive) => ({
    display: 'block', padding: '10px 14px', borderRadius: 8, textDecoration: 'none', fontSize: 14, fontWeight: 500,
    color: isActive ? '#2563eb' : '#475569', background: isActive ? '#eaf1ff' : 'transparent', marginBottom: 4,
  });

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#f5f7fb', fontFamily: "'Segoe UI', system-ui, sans-serif" }}>
      <aside style={{ width: 230, background: '#fff', borderRight: '1px solid #e2e8f0', padding: 16, display: 'flex', flexDirection: 'column', position: 'sticky', top: 0, height: '100vh', boxSizing: 'border-box' }}>
        <div style={{ fontWeight: 700, fontSize: 16, color: '#0f172a', marginBottom: 2 }}>CSRC Training</div>
        <div style={{ fontSize: 12, color: '#64748b', marginBottom: 18 }}>Office Portal</div>
        <nav style={{ flex: 1 }}>
          {links.map(([to, label, end]) => (
            <NavLink key={to} to={to} end={end} style={({ isActive }) => item(isActive)}>{label}</NavLink>
          ))}
        </nav>
        <div style={{ borderTop: '1px solid #e2e8f0', paddingTop: 12, fontSize: 13 }}>
          <div style={{ marginBottom: 8, color: '#334155' }}>{user.name}</div>
          <button onClick={logout} style={{ width: '100%', padding: 8, borderRadius: 8, border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer' }}>Logout</button>
        </div>
      </aside>
      <main style={{ flex: 1, padding: '26px 30px', minWidth: 0 }}><Outlet /></main>
    </div>
  );
}