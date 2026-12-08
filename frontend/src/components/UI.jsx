import React from 'react';
import { motion } from 'framer-motion';
import { ArrowDownRight, ArrowUpRight, Package } from 'lucide-react';

const statusClass = status => `status status-${String(status || '').toLowerCase().replaceAll('_', '-')}`;

export function PageHeading({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-heading-action">{action}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  return <span className={statusClass(status)}><i />{String(status || 'unknown').replaceAll('-', ' ')}</span>;
}

export function StatCard({ label, value, note, icon: Icon = Package, tone = 'blue', trend }) {
  return (
    <motion.article className={`stat-card tone-${tone}`} whileHover={{ y: -3 }} transition={{ duration: 0.18 }}>
      <div className="stat-top"><span className="stat-icon"><Icon size={19} /></span>{trend && <span className="stat-trend"><ArrowUpRight size={14} />{trend}</span>}</div>
      <div className="stat-value">{value}</div>
      <div className="stat-label">{label}</div>
      {note && <div className="stat-note">{note}</div>}
    </motion.article>
  );
}

export function EmptyState({ title, message, icon: Icon = Package, action }) {
  return (
    <div className="empty-state">
      <span className="empty-icon"><Icon size={25} /></span>
      <h3>{title}</h3>
      <p>{message}</p>
      {action}
    </div>
  );
}

export function ErrorMessage({ children }) {
  return children ? <div className="alert alert-error" role="alert"><ArrowDownRight size={16} />{children}</div> : null;
}

export function LoadingState({ label = 'Loading your workspace…' }) {
  return <div className="loading-state"><span className="spinner" />{label}</div>;
}
