import React, { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Crown, Eye, EyeOff, LogIn, UserPlus, ShieldCheck, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Auth({ defaultMode = 'login' }) {
  const [mode, setMode] = useState(defaultMode);
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', city: '' });

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      let loggedUser;
      if (mode === 'login') {
        loggedUser = await login(form.email, form.password);
        showToast(`Welcome back, ${loggedUser.name}!`);
      } else {
        loggedUser = await register(form);
        showToast(`Account created! Welcome, ${loggedUser.name}.`);
      }
      if (redirect) {
        navigate(redirect);
      } else if (loggedUser.role === 'admin') {
        navigate('/admin');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const fillDemo = (type) => {
    setMode('login');
    if (type === 'admin') {
      setForm({ ...form, email: 'admin@aureliagrandeur.com', password: 'Admin@123' });
    } else {
      setForm({ ...form, email: 'aarav.mehta@example.com', password: 'Guest@123' });
    }
  };

  return (
    <div style={{ minHeight: '78vh', display: 'grid', placeItems: 'center', padding: '48px 20px', background: 'var(--beige)' }}>
      <div className="card" style={{ maxWidth: 460, width: '100%', padding: 34, borderTop: '4px solid #c8a45d' }}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <Crown size={28} color="#c8a45d" style={{ margin: '0 auto 8px' }} />
          <h1 className="font-serif" style={{ fontSize: '2rem', color: 'var(--navy)' }}>
            {mode === 'login' ? 'Member Sign In' : 'Create Guest Account'}
          </h1>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            {mode === 'login' ? 'Access your reservations, receipts, or admin console.' : 'Join The Aurelia Grandeur for faster bookings & member perks.'}
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, background: 'var(--ivory)', padding: 4, borderRadius: 10, marginBottom: 20 }}>
          <button
            type="button"
            onClick={() => setMode('login')}
            className="btn btn-sm"
            style={{ background: mode === 'login' ? 'var(--navy)' : 'transparent', color: mode === 'login' ? '#fff' : 'var(--navy)' }}
          >
            <LogIn size={14} /> Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('register')}
            className="btn btn-sm"
            style={{ background: mode === 'register' ? 'var(--navy)' : 'transparent', color: mode === 'register' ? '#fff' : 'var(--navy)' }}
          >
            <UserPlus size={14} /> Register
          </button>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {mode === 'register' && (
            <div className="form-group">
              <label className="form-label">Full Name *</label>
              <input className="form-input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
          )}

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input type="email" className="form-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <div style={{ position: 'relative' }}>
              <input
                type={showPw ? 'text' : 'password'}
                className="form-input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPw(!showPw)}
                style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}
              >
                {showPw ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          {mode === 'register' && (
            <div className="grid-2" style={{ gap: 12 }}>
              <div className="form-group">
                <label className="form-label">Phone</label>
                <input className="form-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              </div>
              <div className="form-group">
                <label className="form-label">City</label>
                <input className="form-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
              </div>
            </div>
          )}

          <button type="submit" disabled={loading} className="btn btn-gold" style={{ marginTop: 6 }}>
            {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
          </button>
        </form>

        {/* Demo Quick Fill */}
        <div style={{ marginTop: 22, paddingTop: 16, borderTop: '1px solid var(--border)' }}>
          <div style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)', marginBottom: 8, textAlign: 'center' }}>
            Quick Demo Access
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <button type="button" onClick={() => fillDemo('guest')} className="btn btn-outline btn-sm" style={{ flex: 1 }}>
              <User size={14} /> Demo Guest
            </button>
            <button type="button" onClick={() => fillDemo('admin')} className="btn btn-primary btn-sm" style={{ flex: 1 }}>
              <ShieldCheck size={14} /> Demo Admin
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
