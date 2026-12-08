import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Bell, Box, Building2, ClipboardList, LayoutDashboard, LogOut, PackagePlus,
  Settings, UserRound, Waypoints
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const customerLinks = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/book', label: 'Book a parcel', icon: PackagePlus },
  { to: '/my-parcels', label: 'My parcels', icon: Box },
  { to: '/track', label: 'Track shipment', icon: Waypoints },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/profile', label: 'My profile', icon: UserRound },
  { to: '/settings', label: 'Settings', icon: Settings }
];

const agentLinks = [
  { to: '/agent', label: 'Operations', icon: LayoutDashboard, end: true },
  { to: '/agent/parcels', label: 'Parcel management', icon: ClipboardList },
  { to: '/agent/hubs', label: 'Hub management', icon: Building2 }
];

export default function NavBar() {
  const auth = useAuth();
  const navigate = useNavigate();
  const links = auth.role === 'agent' ? agentLinks : customerLinks;
  const signOut = () => { auth.logout(); navigate('/'); };

  if (!auth.token) {
    return <header className="public-header"><NavLink to="/" className="brand"><span className="brand-mark"><Box size={18} /></span>swift<span>parcel</span></NavLink><span className="public-tagline">Delivery, made dependable.</span></header>;
  }

  return (
    <aside className="sidebar">
      <NavLink to={auth.role === 'agent' ? '/agent' : '/dashboard'} className="brand">
        <span className="brand-mark"><Box size={18} /></span><span>swift<span>parcel</span></span>
      </NavLink>
      <div className="workspace-label">{auth.role === 'agent' ? 'OPERATIONS' : 'WORKSPACE'}</div>
      <nav className="side-nav" aria-label="Main navigation">
        {links.map(({ to, label, icon: Icon, end }) => (
          <NavLink end={end} key={to} to={to} aria-label={label} title={label} className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </NavLink>
        ))}
      </nav>
      <div className="sidebar-bottom">
        <div className="sidebar-profile">
          <div className="avatar">{(auth.customer?.name || 'S').slice(0, 1).toUpperCase()}</div>
          <div className="sidebar-profile-copy"><strong>{auth.customer?.name || 'SwiftParcel user'}</strong><span>{auth.role === 'agent' ? 'Operations agent' : 'Customer'}</span></div>
        </div>
        <button className="logout-button" onClick={signOut}><LogOut size={17} />Sign out</button>
      </div>
      <button className="mobile-logout" onClick={signOut} aria-label="Sign out" title="Sign out"><LogOut size={17} /></button>
    </aside>
  );
}
