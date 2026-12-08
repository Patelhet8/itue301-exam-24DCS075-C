import React, { useEffect, useState } from 'react';
import { Accessibility, Check, MonitorCog, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PageHeading } from '../components/UI';

const STORAGE_KEY = 'swiftparcel-preferences';
const defaults = { reduceMotion: false, compactView: false };

function readPreferences() {
  try {
    return { ...defaults, ...JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}') };
  } catch {
    return defaults;
  }
}

export default function SettingsPage() {
  const { customer } = useAuth();
  const [preferences, setPreferences] = useState(readPreferences);

  useEffect(() => {
    document.documentElement.classList.toggle('reduce-motion', preferences.reduceMotion);
    document.documentElement.classList.toggle('compact-view', preferences.compactView);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferences));
    window.dispatchEvent(new CustomEvent('swiftparcel-preferences-change', { detail: preferences }));
  }, [preferences]);

  function toggle(key) {
    setPreferences(current => ({ ...current, [key]: !current[key] }));
  }

  return (
    <div>
      <PageHeading eyebrow="PREFERENCES" title="Settings" description="Make your SwiftParcel workspace feel right for you." />
      <div className="settings-layout">
        <section className="settings-card panel">
          <div className="settings-section-head"><span className="settings-section-icon"><Accessibility size={19} /></span><div><h2>Display & accessibility</h2><p>Preferences are saved in this browser.</p></div></div>
          <SettingToggle icon={MonitorCog} title="Reduce motion" description="Tone down non-essential interface animations." checked={preferences.reduceMotion} onChange={() => toggle('reduceMotion')} />
          <SettingToggle icon={MonitorCog} title="Compact parcel cards" description="Use a denser layout for parcel lists." checked={preferences.compactView} onChange={() => toggle('compactView')} />
        </section>
        <section className="settings-card panel">
          <div className="settings-section-head"><span className="settings-section-icon"><ShieldCheck size={19} /></span><div><h2>Account security</h2><p>Your sign-in details stay protected.</p></div></div>
          <div className="security-row"><div><span>Signed-in account</span><strong>{customer?.email || '—'}</strong></div><span className="security-check"><Check size={14} />Secure</span></div>
          <div className="security-note">Your session uses a signed access token. Sign out from the navigation menu when using a shared device.</div>
        </section>
      </div>
    </div>
  );
}

function SettingToggle({ icon: Icon, title, description, checked, onChange }) {
  return (
    <div className="setting-row">
      <span className="setting-icon"><Icon size={17} /></span>
      <div className="setting-copy"><strong>{title}</strong><p>{description}</p></div>
      <button className={`toggle${checked ? ' on' : ''}`} role="switch" aria-checked={checked} aria-label={title} onClick={onChange}><span /></button>
    </div>
  );
}
