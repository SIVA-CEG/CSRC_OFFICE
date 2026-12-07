// PATH: frontend/src/pages/TestingLogin.jsx

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { login } from '../../src_testing/api';

// CSRC Testing login: assistant -> superintendent -> director
// TODO: replace MOCK_DB with a call to your backend (see ProceedingsLogin / TapalLogin)

const CONFIG = {
  icon: '🧪',
  title: 'CSRC Testing',
  subtitle: 'Sign in to CSRC Testing Office Portal',
  description: 'Manage testing requests, sample registration, test reports and payment approvals for industry and academic clients.',
  features: ['Sample & Test Requests', 'Report & Invoice Approvals', 'Assistant → Superintendent → Director'],
  dashboardPath: '/testing-office',
};

// Self-contained CSS, scoped under .tsl-root so it cannot clash with other modules.
const CSS = `
.tsl-root {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  position: relative;
  overflow: hidden;
  background: #f4f7fb;
  font-family: 'DM Sans', 'Sora', sans-serif;
}
.tsl-bg-left {
  position: absolute; top: -20%; left: -15%; width: 60%; height: 140%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(15,118,110,0.10) 0%, transparent 70%);
  pointer-events: none;
}
.tsl-bg-right {
  position: absolute; bottom: -25%; right: -18%; width: 55%; height: 130%;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(20,184,166,0.08) 0%, transparent 70%);
  pointer-events: none;
}
.tsl-bg-dots {
  position: absolute; inset: 0;
  background-image: radial-gradient(rgba(30,41,59,0.06) 1px, transparent 1px);
  background-size: 26px 26px;
  pointer-events: none;
}
.tsl-back {
  position: absolute; top: 24px; left: 28px;
  font-family: inherit; font-size: 13px; font-weight: 700; color: #475569;
  background: rgba(255,255,255,0.8);
  border: 1px solid #e5e7eb; border-radius: 10px;
  padding: 9px 16px; cursor: pointer; z-index: 2;
  transition: all 0.18s ease;
}
.tsl-back:hover { background: #ffffff; border-color: #cbd5e1; transform: translateX(-2px); }

.tsl-card {
  position: relative; z-index: 1; display: flex;
  width: 880px; max-width: 94vw; min-height: 520px;
  background: #ffffff; border-radius: 26px; overflow: hidden;
  box-shadow: 0 30px 70px rgba(15,23,42,0.16);
  border: 1px solid #eef0f3;
  animation: tsl-rise 0.5s cubic-bezier(0.16, 1, 0.3, 1) both;
}
@keyframes tsl-rise {
  from { opacity: 0; transform: translateY(18px) scale(0.985); }
  to   { opacity: 1; transform: translateY(0) scale(1); }
}

/* left info panel */
.tsl-panel-left {
  flex: 0 0 46%;
  background: linear-gradient(150deg, #0f766e 0%, #14b8a6 100%);
  color: #fff; padding: 46px 38px;
  display: flex; flex-direction: column; justify-content: center;
  position: relative; overflow: hidden;
}
.tsl-panel-left::after {
  content: ''; position: absolute; top: -60px; right: -60px;
  width: 220px; height: 220px; border-radius: 50%;
  background: radial-gradient(circle, rgba(255,255,255,0.10), transparent 70%);
  pointer-events: none;
}
.tsl-panel-icon-badge {
  width: 60px; height: 60px; border-radius: 16px;
  background: rgba(255,255,255,0.14);
  border: 1px solid rgba(255,255,255,0.22);
  display: flex; align-items: center; justify-content: center;
  font-size: 28px; margin-bottom: 20px;
}
.tsl-panel-title { font-size: 24px; font-weight: 700; margin: 0 0 12px; letter-spacing: -0.3px; }
.tsl-panel-desc { font-size: 13.5px; line-height: 1.65; color: rgba(255,255,255,0.92); margin: 0 0 26px; }
.tsl-features { display: flex; flex-direction: column; gap: 10px; }
.tsl-feature-item {
  display: flex; align-items: center; gap: 9px;
  font-size: 12.5px; font-weight: 600; color: #fff;
  background: rgba(255,255,255,0.14);
  border: 1px solid rgba(255,255,255,0.10);
  border-radius: 10px; padding: 10px 13px;
}
.tsl-feature-check {
  width: 18px; height: 18px; border-radius: 50%;
  background: rgba(255,255,255,0.24);
  display: flex; align-items: center; justify-content: center;
  font-size: 10px; flex-shrink: 0;
}

/* right form panel */
.tsl-panel-right { flex: 1; padding: 46px 42px; display: flex; flex-direction: column; justify-content: center; }
.tsl-form-header { margin-bottom: 28px; }
.tsl-form-title { font-size: 25px; font-weight: 700; color: #111827; margin: 0 0 6px; letter-spacing: -0.4px; }
.tsl-form-sub { font-size: 13px; color: #6b7280; margin: 0; }
.tsl-form { display: flex; flex-direction: column; gap: 18px; }
.tsl-field { display: flex; flex-direction: column; gap: 7px; }
.tsl-field label { font-size: 11.5px; font-weight: 700; color: #4b5563; text-transform: uppercase; letter-spacing: 0.5px; }

.tsl-input-wrap {
  display: flex; align-items: center; gap: 8px;
  background: #f9fafb; border: 1.5px solid #e2e5ea;
  border-radius: 10px; padding: 0 12px;
  transition: border-color 0.15s ease, box-shadow 0.15s ease, background 0.15s ease;
}
.tsl-input-wrap:focus-within {
  border-color: #14b8a6; background: #ffffff;
  box-shadow: 0 0 0 4px rgba(20,184,166,0.14);
}
.tsl-input-icon { font-size: 14px; flex-shrink: 0; opacity: 0.65; }
.tsl-input-wrap input {
  flex: 1; border: none; outline: none; background: transparent;
  padding: 12px 0; font-size: 13.5px; color: #111827;
  font-family: inherit; min-width: 0;
}
/* hide native password-reveal icons so only our toggle shows */
.tsl-input-wrap input[type='password']::-ms-reveal,
.tsl-input-wrap input[type='password']::-ms-clear { display: none; width: 0; height: 0; }
.tsl-input-wrap input::-webkit-contacts-auto-fill-button,
.tsl-input-wrap input::-webkit-credentials-auto-fill-button {
  visibility: hidden; display: none !important; pointer-events: none; position: absolute; right: 0;
}
.tsl-toggle-pass {
  border: none; background: transparent; cursor: pointer;
  font-size: 15px; padding: 4px; flex-shrink: 0; line-height: 1; opacity: 0.7;
  transition: opacity 0.15s ease, transform 0.15s ease;
}
.tsl-toggle-pass:hover { opacity: 1; transform: scale(1.08); }

.tsl-error {
  display: flex; align-items: center; gap: 8px;
  font-size: 12.5px; font-weight: 600; color: #dc2626;
  background: rgba(220,38,38,0.08);
  border: 1px solid rgba(220,38,38,0.2);
  border-radius: 9px; padding: 10px 12px;
  animation: tsl-shake 0.32s ease;
}
@keyframes tsl-shake {
  0%, 100% { transform: translateX(0); }
  25% { transform: translateX(-4px); }
  75% { transform: translateX(4px); }
}

.tsl-btn {
  margin-top: 4px; padding: 13px; border-radius: 12px; border: none;
  background: linear-gradient(135deg, #0f766e, #14b8a6);
  color: #fff; font-family: inherit; font-weight: 700; font-size: 14.5px;
  cursor: pointer;
  box-shadow: 0 10px 24px rgba(15,118,110,0.28);
  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;
  display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 22px;
}
.tsl-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 14px 30px rgba(15,118,110,0.36); }
.tsl-btn:active:not(:disabled) { transform: translateY(0); }
.tsl-btn:disabled { cursor: wait; opacity: 0.85; }
.tsl-btn:focus-visible { outline: 3px solid rgba(20,184,166,0.4); outline-offset: 2px; }

.tsl-spinner {
  width: 16px; height: 16px;
  border: 2.5px solid rgba(255,255,255,0.4); border-top-color: #fff;
  border-radius: 50%; animation: tsl-spin 0.7s linear infinite;
}
@keyframes tsl-spin { to { transform: rotate(360deg); } }

.tsl-dev-hint {
  margin-top: 20px; font-size: 11px; color: #9ca3af; text-align: center;
  line-height: 1.7; padding-top: 14px; border-top: 1px dashed #e5e7eb;
}
.tsl-dev-hint strong { color: #6b7280; }

@media (max-width: 760px) {
  .tsl-card { flex-direction: column; width: 92vw; min-height: 0; }
  .tsl-panel-left { flex: none; padding: 32px 28px; }
  .tsl-panel-right { padding: 32px 28px; }
}
@media (prefers-reduced-motion: reduce) {
  .tsl-card, .tsl-back, .tsl-btn, .tsl-toggle-pass, .tsl-error { animation: none !important; transition: none !important; }
}
`;

export default function TestingLogin() {
  const navigate = useNavigate();

  const [form, setForm] = useState({ userId: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setError('');
  };

const handleSubmit = async (e) => {
  e.preventDefault();
  if (!form.userId || !form.password) {
    setError('Please enter both User ID and Password.');
    return;
  }
  setLoading(true);
  try {
    await login(form.userId, form.password);
    navigate(CONFIG.dashboardPath);
  } catch (err) {
    setLoading(false);
    setError(err.message);
  }
};

  return (
    <div className="tsl-root">
      <style>{CSS}</style>

      <div className="tsl-bg-left" />
      <div className="tsl-bg-right" />
      <div className="tsl-bg-dots" />

      <button className="tsl-back" onClick={() => navigate('/')}>← Back to Portal</button>

      <div className="tsl-card">
        <div className="tsl-panel-left">
          <div className="tsl-panel-icon-badge">{CONFIG.icon}</div>
          <h2 className="tsl-panel-title">{CONFIG.title}</h2>
          <p className="tsl-panel-desc">{CONFIG.description}</p>
          <div className="tsl-features">
            {CONFIG.features.map(f => (
              <div key={f} className="tsl-feature-item">
                <span className="tsl-feature-check">✓</span>
                <span>{f}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="tsl-panel-right">
          <div className="tsl-form-header">
            <h1 className="tsl-form-title">Welcome Back</h1>
            <p className="tsl-form-sub">{CONFIG.subtitle}</p>
          </div>

          <form className="tsl-form" onSubmit={handleSubmit} noValidate>
            <div className="tsl-field">
              <label htmlFor="userId">User ID</label>
              <div className="tsl-input-wrap">
                <span className="tsl-input-icon">👤</span>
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

            <div className="tsl-field">
              <label htmlFor="password">Password</label>
              <div className="tsl-input-wrap">
                <span className="tsl-input-icon">🔒</span>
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
                  className="tsl-toggle-pass"
                  onClick={() => setShowPass((s) => !s)}
                  tabIndex={-1}
                  aria-label={showPass ? 'Hide password' : 'Show password'}
                >
                  {showPass ? '🙈' : '👁️'}
                </button>
              </div>
            </div>

            {error && <div className="tsl-error" role="alert">⚠️ {error}</div>}

            <button type="submit" className="tsl-btn" disabled={loading}>
              {loading ? <span className="tsl-spinner" /> : <>Sign In <span>→</span></>}
            </button>
          </form>

        </div>
      </div>
    </div>
  );
}