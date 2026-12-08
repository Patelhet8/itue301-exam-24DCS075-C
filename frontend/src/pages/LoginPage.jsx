import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Box, CheckCircle2, Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import ParcelScene from '../components/ParcelScene';
import { useAuth } from '../context/AuthContext';
import { ErrorMessage } from '../components/UI';

export default function LoginPage() {
  const [register, setRegister] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const auth = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (auth.token) navigate(auth.role === 'agent' ? '/agent' : '/dashboard', { replace: true });
  }, [auth.token, auth.role, navigate]);

  async function submit(event) {
    event.preventDefault();
    setMessage('');
    setError('');
    setLoading(true);
    try {
      if (register) {
        await api('/auth/register', { method: 'POST', body: form });
        setRegister(false);
        setForm(current => ({ ...current, password: '' }));
        setMessage('Your account is ready. Sign in to get started.');
      } else {
        const data = await api('/auth/login', { method: 'POST', body: form });
        auth.login(data);
        navigate(data.role === 'agent' ? '/agent' : '/dashboard');
      }
    } catch (reason) {
      setError(reason.message);
    } finally {
      setLoading(false);
    }
  }

  function update(key, value) {
    setForm(current => ({ ...current, [key]: value }));
  }

  return (
    <div className="auth-page">
      <section className="auth-showcase">
        <div className="auth-showcase-glow" />
        <span className="showcase-overline"><span className="live-dot" /> YOUR DELIVERY PARTNER</span>
        <h1>Good things<br />are <em>on the way.</em></h1>
        <p>From a quick pickup to a safe arrival, keep your deliveries moving with SwiftParcel.</p>
        <div className="auth-illustration"><ParcelScene className="auth-scene" /></div>
        <div className="showcase-footer"><span><CheckCircle2 size={15} />Trusted local hubs</span><span><CheckCircle2 size={15} />Simple shipment tracking</span></div>
        <div className="auth-decoration decoration-a" /><div className="auth-decoration decoration-b" />
      </section>
      <section className="auth-panel">
        <div className="auth-form-wrap">
          <div className="auth-mobile-brand"><span className="brand-mark"><Box size={17} /></span>swift<span>parcel</span></div>
          <span className="eyebrow">{register ? 'JOIN SWIFTPARCEL' : 'WELCOME BACK'}</span>
          <h2>{register ? 'Create your account' : 'Sign in to your account'}</h2>
          <p className="auth-subtitle">{register ? 'A smoother way to send and receive.' : 'Pick up right where you left off.'}</p>
          {message && <div className="alert alert-success"><CheckCircle2 size={16} />{message}</div>}
          <ErrorMessage>{error}</ErrorMessage>
          <form onSubmit={submit} className="auth-form">
            {register && <label className="field-label">Full name<span className="input-icon"><UserRound size={17} /><input required autoComplete="name" value={form.name} onChange={event => update('name', event.target.value)} placeholder="Your name" /></span></label>}
            <label className="field-label">Email address<span className="input-icon"><Mail size={17} /><input required type="email" autoComplete="email" value={form.email} onChange={event => update('email', event.target.value)} placeholder="you@example.com" /></span></label>
            <label className="field-label">Password<span className="input-icon"><LockKeyhole size={17} /><input required minLength={6} type={showPassword ? 'text' : 'password'} autoComplete={register ? 'new-password' : 'current-password'} value={form.password} onChange={event => update('password', event.target.value)} placeholder="At least 6 characters" /><button className="password-toggle" type="button" onClick={() => setShowPassword(value => !value)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
            {register && <label className="field-label">Phone <span className="optional">(optional)</span><span className="input-icon"><Phone size={17} /><input type="tel" autoComplete="tel" value={form.phone} onChange={event => update('phone', event.target.value)} placeholder="Your contact number" /></span></label>}
            <button className="button button-primary auth-submit" disabled={loading}>{loading ? <><span className="button-spinner" />Please wait…</> : <>{register ? 'Create account' : 'Sign in'}<ArrowRight size={17} /></>}</button>
          </form>
          <div className="auth-switch">{register ? 'Already have an account?' : 'New to SwiftParcel?'} <button onClick={() => { setRegister(value => !value); setError(''); setMessage(''); }}>{register ? 'Sign in' : 'Create an account'}</button></div>
          <div className="auth-privacy"><LockKeyhole size={13} />Your account is protected with secure authentication</div>
        </div>
        <motion.div className="auth-bottom-note" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}>Moving what matters, with care.</motion.div>
      </section>
    </div>
  );
}
