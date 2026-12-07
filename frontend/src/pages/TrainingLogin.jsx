// PATH: frontend/src/pages/TrainingLogin.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

// CSRC Training login: assistant -> superintendent -> director
// TODO: replace MOCK_DB with a call to your backend (see ProceedingsLogin / TapalLogin)
const MOCK_DB = [
  { userId: 'ast1', password: '123', role: 'assistant',      name: 'Mr. R. Senthilkumar' },
  { userId: 'sup1', password: '123', role: 'superintendent', name: 'Mr. T. Anbarasan' },
  { userId: 'dir1', password: '123', role: 'director',       name: 'Dr. S. Balasivanandha Prabu' },
];

const CONFIG = {
  icon: '🎓',
  title: 'CSRC Training',
  subtitle: 'Sign in to CSRC Training Office Portal',
  description: 'Manage training programmes, participant registrations, fee collection and certificates.',
  features: ['Programme Management', 'Participant & Fee Tracking', 'Assistant → Superintendent → Director'],
  dashboardPath: '/training-office',
};

// Self-contained CSS, scoped under .trl-root so it cannot clash with other modules.
const CSS = `
.trl-root {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: #f4f7fb;
  font-family: 'DM Sans', 'Sora', sans-serif;
}
.trl-bg-left {
  position: absolute; top: -20%; left: -15%; width: 60%; height: 140%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(161,98,7,0.10) 0%, transparent 70%);
  pointer-events: none;
}
.trl-bg-right {
  position: absolute; bottom: -25%; right: -18%; width: 55%; height: 130%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(234,179,8,0.08) 0%, transparent 70%);
  pointer-events: none;
}
.trl-bg-dots {
  position: absolute; inset: 0;
  background-image: radial-gradient(rgba(30,41,59,0.06) 1px, transparent 1px);
  background-size: 26px 26px;
  pointer-events: none;
}
.trl-back {
  position: absolute; top: 24px; left: 28px;
  font-family: inherit; font-size: 13px; font-weight: 700; color: #475569;
  background: rgba(255,255,255,0.8);
  border: 1px solid #e5e7eb; border-radius: 10px;
  padding: 9px 16px; cursor: pointer; z-index: 2;
  transition: all 0.18s ease;
}
.trl-back:hover { background: #ffffff; border-color: #cbd5e1; transform: translateX(-2px); }

.trl-card {
  position: relative; z-index: 1; display: flex;
  width: 880px; max-width: 94vw; min-height: 520px;
  background: #ffffff; border-radius: 26px; overflow: hidden;
  box-shadow: 0 30px 70px rgba(15,23,42,0.16);
  border: 1px solid #eef0f3;
  animation: trl-rise 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes trl-rise {
  from { opacity: 0; transform: translateY(18px) scale(0.985); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* left info panel */
.trl-panel-left {
  flex: 0 0 46%;
  background: linear-gradient(150deg, #a16207 0%, #eab308 100%);
  color: #fff; padding: 46px 38px;
  display: flex; flex-direction: column; justify-content: center;
  position: relative; overflow: hidden;
}
.trl-panel-left::after {
  content: ''; position: absolute; top: -60px; right: -60px;
  width: 220px; height: 220px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.10), transparent 70%);
  pointer-events: none;
}
.trl-panel-icon-badge {
  width: 60px; height: 60px; border-radius: 16px;
  background: rgba(255,255,255,0.14);
  border: 1px solid rgba(255,255,255,0.22);
  display: flex; align-items: center; justify-content: center;
  font-size: 28px; margin-bottom: 20px;
}
.trl-panel-title { font-size: 24px; font-weight: 700; margin: 0 0 12px; letter-spacing: -0.3px; }
.trl-panel-desc { font-size: 13.5px; line-height: 1.65; color: rgba(255,255,255,0.92); margin: 0 0 26px; }
.trl-features { display: flex; flex-direction: column; gap: 10px; }
.trl-feature-item {
  display: flex; align-items: center; gap: 9px;
  font-size: 12.5px; font-weight: 600; color: #fff;
  background: rgba(255,255,255,0.14);
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: 10px; padding: 10px 13px;
}
.trl-feature-check {
  width: 18px; height: 18px; border-radius: 50%;
  background: rgba(255,255,255,0.24);
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; flex-shrink: 0;
}

/* right form panel */
.trl-panel-right { flex: 1; padding: 46px 42px; display: flex; flex-direction: column; justify-content: center; }
.trl-form-header { margin-bottom: 28px; }
.trl-form-title { font-size: 25px; font-weight: 700; color: #111827; margin: 0 0 6px; letter-spacing: -0.4px; }
.trl-form-sub { font-size: 13px; color: #6b7280; margin: 0; }
.trl-form { display: flex; flex-direction: column; gap: 18px; }
.trl-field { display: flex; flex-direction: column; gap: 7px; }
.trl-field label { font-size: 11.5px; font-weight: 700; color: #4b5563; text-transform: uppercase; letter-spacing: 0.5px; }

.trl-input-wrap {
  display: flex; align-items: center; gap: 8px;
  background: #f9fafb; border: 1.5px solid #e2e5ea;
  border-radius: 10px; padding: 0 12px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.trl-input-wrap:focus-within {
  border-color: #eab308; background: #ffffff;
  box-shadow: 0 0 0 4px rgba(234,179,8,0.14);
}
.trl-input-icon { font-size: 14px; flex-shrink: 0; opacity: 0.65; }
.trl-input-wrap input {
  flex: 1; border: none; outline: none; background: transparent;
  padding: 12px 0; font-size: 13.5px; color: #111827;
  font-family: inherit; min-width: 0;
}
/* hide native password-reveal icons so only our toggle shows */
.trl-input-wrap input[type='password']::-ms-reveal,
.trl-input-wrap input[type='password']::-ms-clear { display: none; width: 0; height: 0; }
.trl-input-wrap input::-webkit-contacts-auto-fill-button,
.trl-input-wrap input::-webkit-credentials-auto-fill-button {
  visibility: hidden; display: none !important; pointer-events: none; position: absolute; right: 0;
}
.trl-toggle-pass {
  border: none; background: transparent; cursor: pointer;
  font-size: 15px; padding: 4px; flex-shrink: 0; line-height: 1; opacity: 0.7;
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.trl-toggle-pass:hover { opacity: 1; transform: scale(1.08); }

.trl-error {
  display: flex; align-items: center; gap: 8px;
  font-size: 12.5px; font-weight: 600; color: #dc2626;
  background: rgba(220,38,38,0.08);
  border: 1px solid rgba(220,38,38,0.2);
  border-radius: 9px; padding: 10px 12px;
  animation: trl-shake 0.32s ease;
}
@keyframes trl-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

.trl-btn {
  margin-top: 4px; padding: 13px; border-radius: 12px; border: none;
  background: linear-gradient(135deg, #a16207, #eab308);
  color: #fff; font-family: inherit; font-weight: 700; font-size: 14.5px;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(161,98,7,0.28);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
  display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 22px;
}
.trl-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 14px 30px rgba(161,98,7,0.36); }
.trl-btn:active:not(:disabled) { transform: translateY(0); }
.trl-btn:disabled { cursor: wait; opacity: 0.85; }
.trl-btn:focus-visible { outline: 3px solid rgba(234,179,8,0.4); outline-offset: 2px; }

.trl-spinner {
  width: 16px; height: 16px;
  border: 2.5px solid rgba(255,255,255,0.4); border-top-color: #fff;
  border-radius: 50%; animation: trl-spin 0.7s linear infinite;
}
@keyframes trl-spin { to { transform: rotate(360deg); } }

.trl-dev-hint {
  margin-top: 20px; font-size: 11px; color: #9ca3af; text-align: center;
  line-height: 1.7; padding-top: 14px; border-top: 1px dashed #e5e7eb;
}
.trl-dev-hint strong { color: #6b7280; }

@media (max-width: 760px) {
  .trl-card { flex-direction: column; width: 92vw; min-height: 0; }
  .trl-panel-left { flex: none; padding: 32px 28px; }
  .trl-panel-right { padding: 32px 28px; }
}
@media (prefers-reduced-motion: reduce) {
  .trl-card, .trl-back, .trl-btn, .trl-toggle-pass, .trl-error { animation: none !important; transition: none !important; }
}
`;

export default function TrainingLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ userId: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.userId || !form.password) {
      setError('Please enter both User ID and Password.');
      return;
    }
    setLoading(true);
    setTimeout(() => {
      const user = MOCK_DB.find(u => u.userId === form.userId && u.password === form.password);
      if (user) {
        // Own storage keys so this login can coexist with other modules in the same tab
        sessionStorage.setItem('trainingUserRole', user.role);
        sessionStorage.setItem('trainingUserName', user.name);
        navigate(CONFIG.dashboardPath);
      } else {
        setLoading(false);
        setError('Invalid User ID or Password.');
      }
    }, 900);
  };

  return (
    <div className="trl-root">
      <style>{CSS}</style>

      <div className="trl-bg-left" />
      <div className="trl-bg-right" />
      <div className="trl-bg-dots" />

      <button className="trl-back" onClick={() => navigate('/')}>← Back to Portal</button>

      <div className="trl-card">
        <div className="trl-panel-left">
          <div className="trl-panel-icon-badge">{CONFIG.icon}</div>
          <h2 className="trl-panel-title">{CONFIG.title}</h2>
          <p className="trl-panel-desc">{CONFIG.description}</p>
          <div className="trl-features">
            {CONFIG.features.map(f => (
              <div key={f} className="trl-feature-item">
                <span className="trl-feature-check">✓</span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="trl-panel-right">
          <div className="trl-form-header">
            <h1 className="trl-form-title">Welcome Back</h1>
            <p className="trl-form-sub">{CONFIG.subtitle}</p>
          </div>

          <form className="trl-form" onSubmit={handleSubmit} noValidate>
            <div className="trl-field">
              <label htmlFor="userId">User ID</label>
              <div className="trl-input-wrap">
                <span className="trl-input-icon">👤</span>
                <input
                  id="userId"
                  name="userId"
                  type="text"
                  autoComplete="username"
                  placeholder="Enter your User ID"
                  value={form.userId}
                  onChange={handleChange}
                />
              </div>
            </div>

            <div className="trl-field">
              <label htmlFor="password">Password</label>
              <div className="trl-input-wrap">
                <span className="trl-input-icon">🔒</span>
                <input
                  id="password"
                  name="password"
                  type={showPass ? 'text' : 'password'}
                  autoComplete="current-password"
                  placeholder="Enter your Password"
                  value={form.password}
                  onChange={handleChange}
                />
                <button
                  type="button"
                  className="trl-toggle-pass"
                  onClick={() => setShowPass((s) => !s)}
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && <div className="trl-error" role="alert">⚠️ {error}</div>}

            <button type="submit" className="trl-btn" disabled={loading}>
              {loading ? <span className="trl-spinner" /> : <>Sign In <span>→</span></>}
            </button>
          </form>

          <div className="trl-dev-hint">
            <strong>Dev credentials:</strong><br />
            ast1 / 123 &nbsp;|&nbsp; sup1 / 123 &nbsp;|&nbsp; dir1 / 123
          </div>
        </div>
      </div>
    </div>
  );
}