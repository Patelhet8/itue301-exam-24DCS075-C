import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bell, CheckCircle2 } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { EmptyState, ErrorMessage, LoadingState, PageHeading, StatusBadge } from '../components/UI';

export default function NotificationsPage() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/parcels/my', { token }).then(setParcels).catch(reason => setError(reason.message)).finally(() => setLoading(false));
  }, [token]);

  const updates = useMemo(() => parcels.flatMap(parcel => {
    const history = parcel.statusHistory?.length
      ? parcel.statusHistory
      : [{ status: parcel.status, changedAt: parcel.updatedAt || parcel.createdAt }];
    return history.map((entry, index) => ({ ...entry, trackingId: parcel.trackingId, destinationCity: parcel.destinationCity, id: `${parcel.trackingId}-${entry.status}-${entry.changedAt || index}` }));
  }).sort((a, b) => new Date(b.changedAt) - new Date(a.changedAt)), [parcels]);

  return (
    <div>
      <PageHeading eyebrow="ACTIVITY CENTER" title="Notifications" description="Shipment updates recorded from your parcel activity." />
      <ErrorMessage>{error}</ErrorMessage>
      {loading ? <LoadingState label="Loading shipment updates…" /> : updates.length ? (
        <section className="notification-list panel">
          {updates.map(update => <article className="notification-item" key={update.id}>
            <span className="notification-icon"><Bell size={17} /></span>
            <div className="notification-copy"><div className="notification-title"><strong>Shipment update</strong><StatusBadge status={update.status} /></div><p><Link to={`/parcels/${encodeURIComponent(update.trackingId)}`}>{update.trackingId}</Link> · {update.destinationCity} — status updated to <b>{update.status.replaceAll('-', ' ')}</b>.</p><time>{update.changedAt ? new Date(update.changedAt).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : 'Time not available'}</time></div>
          </article>)}
        </section>
      ) : <EmptyState title="All caught up" message="Updates will appear here when a shipment status is recorded." icon={CheckCircle2} />}
    </div>
  );
}
