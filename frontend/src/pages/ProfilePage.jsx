import React, { useEffect, useState } from 'react';
import { CheckCircle2, Save, UserRound } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { ErrorMessage, LoadingState, PageHeading } from '../components/UI';

export default function ProfilePage() {
  const auth = useAuth();
  const [form, setForm] = useState({ name: '', email: '', phone: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api('/auth/me', { token: auth.token })
      .then(profile => setForm({ name: profile.name, email: profile.email, phone: profile.phone || '' }))
      .catch(reason => setError(reason.message))
      .finally(() => setLoading(false));
  }, [auth.token]);

  async function submit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    setSaved(false);
    try {
      const profile = await api('/auth/me', { token: auth.token, method: 'PATCH', body: form });
      auth.login({ customer: { id: profile.id, name: profile.name, email: profile.email }, token: auth.token, role: profile.role });
      setForm({ name: profile.name, email: profile.email, phone: profile.phone || '' });
      setSaved(true);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeading eyebrow="ACCOUNT" title="My profile" description="Keep your contact details up to date." />
      {loading ? <LoadingState label="Loading your profile…" /> : <div className="profile-layout">
        <section className="profile-card panel">
          <div className="profile-card-heading"><span className="profile-large-avatar"><UserRound size={25} /></span><div><h2>Personal information</h2><p>These details are associated with your account.</p></div></div>
          <ErrorMessage>{error}</ErrorMessage>
          {saved && <div className="alert alert-success"><CheckCircle2 size={16} />Profile changes saved.</div>}
          <form onSubmit={submit}>
            <label className="field-label">Full name<input required value={form.name} onChange={event => setForm(current => ({ ...current, name: event.target.value }))} autoComplete="name" /></label>
            <label className="field-label">Email address<input required type="email" value={form.email} onChange={event => setForm(current => ({ ...current, email: event.target.value }))} autoComplete="email" /></label>
            <label className="field-label">Phone number <span className="optional">(optional)</span><input type="tel" value={form.phone} onChange={event => setForm(current => ({ ...current, phone: event.target.value }))} autoComplete="tel" /></label>
            <div className="profile-account-meta"><span>Account type</span><strong>{auth.role === 'agent' ? 'Operations agent' : 'Customer'}</strong></div>
            <button className="button button-primary" disabled={saving}>{saving ? <><span className="button-spinner" />Saving…</> : <><Save size={16} />Save changes</>}</button>
          </form>
        </section>
        <aside className="profile-tip"><span className="profile-tip-icon"><CheckCircle2 size={18} /></span><h3>Your details, protected.</h3><p>Your account is secured with token-based authentication. Public registration cannot change your account role.</p></aside>
      </div>}
    </div>
  );
}
