import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { ArrowRight, Building2, CheckCircle2, Clock3, PackageCheck, Search, Truck, Wifi, WifiOff } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import { EmptyState, ErrorMessage, LoadingState, PageHeading, StatCard, StatusBadge } from '../components/UI';

import GpsSharing from '../components/GpsSharing';
const nextStatus = { booked: 'in-transit', 'in-transit': 'out-for-delivery', 'out-for-delivery': 'delivered' };

export default function AgentPanel() {
  const { token } = useAuth();
  const location = useLocation();
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const [updating, setUpdating] = useState('');
  const [updatingHub, setUpdatingHub] = useState('');
  const [view, setView] = useState(location.pathname.endsWith('/hubs') ? 'hubs' : location.pathname.endsWith('/parcels') ? 'parcels' : 'overview');

  useEffect(() => {
    setView(location.pathname.endsWith('/hubs') ? 'hubs' : location.pathname.endsWith('/parcels') ? 'parcels' : 'overview');
  }, [location.pathname]);

  useEffect(() => {
    setLoading(true);
    api('/parcels/operations', { token })
      .then(setParcels)
      .catch(reason => setError(reason.message))
      .finally(() => setLoading(false));
    if (location.pathname.endsWith('/hubs')) {
      setLoadingHubs(true);
      api('/hubs', { token }).then(setHubs).catch(reason => setError(reason.message)).finally(() => setLoadingHubs(false));
    }
  }, [token, location.pathname]);

  const visibleParcels = useMemo(() => parcels.filter(parcel => {
    const matchesStatus = filter === 'all' || parcel.status === filter;
    const matchesQuery = `${parcel.trackingId} ${parcel.destinationCity} ${parcel.originHubId?.name || ''}`.toLowerCase().includes(query.toLowerCase().trim());
    return matchesStatus && matchesQuery;
  }), [parcels, filter, query]);

  async function updateStatus(parcel) {
    const status = nextStatus[parcel.status];
    if (!status) return;
    setUpdating(parcel.trackingId);
    setError('');
    try {
      const updated = await api(`/parcels/${encodeURIComponent(parcel.trackingId)}/status`, { token, method: 'PATCH', body: { status } });
      setParcels(current => current.map(item => item.trackingId === parcel.trackingId ? updated : item));
    } catch (reason) {
      setError(reason.message);
    } finally {
      setUpdating('');
    }
  }

  async function toggleHub(hub) {
    setUpdatingHub(hub._id);
    setError('');
    try {
      const updated = await api(`/hubs/${hub._id}`, { token, method: 'PATCH' });
      setHubs(current => current.map(item => item._id === hub._id ? updated : item));
    } catch (reason) {
      setError(reason.message);
    } finally {
      setUpdatingHub('');
    }
  }

  const heading = view === 'hubs'
    ? { eyebrow: 'NETWORK SETTINGS', title: 'Hub management', description: 'Manage pickup hub availability across your network.' }
    : view === 'parcels'
      ? { eyebrow: 'LIVE OPERATIONS', title: 'Parcel management', description: 'Search shipments and record the next delivery milestone.' }
      : { eyebrow: 'OPERATIONS OVERVIEW', title: 'Good day, team.', description: 'A clear view of today’s parcel flow.' };

  return (
    <div className="agent-page">
      <PageHeading {...heading} /><GpsSharing parcels={parcels} token={token}/>
      <ErrorMessage>{error}</ErrorMessage>
      {view === 'hubs' ? <section className="panel hub-panel">
        <div className="panel-heading"><div><span className="eyebrow">PICKUP NETWORK</span><h2>Service hubs</h2></div><span className="hub-count"><Building2 size={15} />{hubs.length} hubs</span></div>
        {loadingHubs ? <LoadingState label="Loading hub network…" /> : hubs.length ? <div className="hub-list">
          {hubs.map(hub => <article className="hub-row" key={hub._id}>
            <span className={`hub-icon${hub.isOperational ? ' operational' : ''}`}><Building2 size={19} /></span>
            <div className="hub-details"><strong>{hub.name}</strong><span>{hub.city} · {hub.pincode}</span></div>
            <span className={`hub-status${hub.isOperational ? ' operational' : ''}`}><i />{hub.isOperational ? 'Operational' : 'Paused'}</span>
            <button className={`button ${hub.isOperational ? 'button-danger-quiet' : 'button-primary'}`} disabled={updatingHub === hub._id} onClick={() => toggleHub(hub)}>{updatingHub === hub._id ? 'Updating…' : hub.isOperational ? <><WifiOff size={15} />Pause hub</> : <><Wifi size={15} />Activate</>}</button>
          </article>)}
        </div> : <EmptyState title="No hubs found" message="Hub records will appear here when available." icon={Building2} />}
      </section> : (
        <>
          {view === 'overview' && <div className="stats-grid agent-stats">
            <StatCard label="Total shipments" value={loading ? '—' : parcels.length} note="Across all customers" icon={Truck} tone="blue" />
            <StatCard label="Awaiting pickup" value={loading ? '—' : parcels.filter(parcel => parcel.status === 'booked').length} note="Booked parcels" icon={Clock3} tone="orange" />
            <StatCard label="In progress" value={loading ? '—' : parcels.filter(parcel => ['in-transit', 'out-for-delivery'].includes(parcel.status)).length} note="Moving through network" icon={Truck} tone="purple" />
            <StatCard label="Delivered" value={loading ? '—' : parcels.filter(parcel => parcel.status === 'delivered').length} note="Completed shipments" icon={PackageCheck} tone="green" />
          </div>}
          <section className="panel operations-panel">
            <div className="panel-heading"><div><span className="eyebrow">{view === 'overview' ? 'RECENT ACTIVITY' : 'SHIPMENT QUEUE'}</span><h2>{view === 'overview' ? 'Latest parcels' : 'All parcels'}</h2></div>{view === 'overview' && <Link className="subtle-link" to="/agent/parcels">Manage all<ArrowRight size={15} /></Link>}</div>
            {view === 'parcels' && <div className="operations-toolbar"><div className="parcel-search"><Search size={16} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tracking, city or hub" /></div><select value={filter} onChange={event => setFilter(event.target.value)} aria-label="Filter parcel status"><option value="all">All statuses</option>{['booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'].map(status => <option key={status} value={status}>{status.replaceAll('-', ' ')}</option>)}</select></div>}
            {loading ? <LoadingState label="Loading operational parcels…" /> : visibleParcels.length ? (
              <div className="table-scroll"><table className="operations-table"><thead><tr><th>Tracking ID</th><th>Destination</th><th>Origin hub</th><th>Service</th><th>Status</th><th>Next action</th></tr></thead><tbody>
                {(view === 'overview' ? parcels.slice(0, 6) : visibleParcels).map(parcel => <tr key={parcel.trackingId}>
                  <td><Link to={`/track/${encodeURIComponent(parcel.trackingId)}`} className="table-tracking">{parcel.trackingId}</Link><small>{new Date(parcel.createdAt).toLocaleDateString()}</small></td>
                  <td>{parcel.destinationCity}</td><td>{parcel.originHubId?.name || '—'}</td><td className="capitalize">{parcel.serviceType}</td><td><StatusBadge status={parcel.status} /></td>
                  <td>{nextStatus[parcel.status] ? <button className="table-action" disabled={updating === parcel.trackingId} onClick={() => updateStatus(parcel)}>{updating === parcel.trackingId ? 'Updating…' : `Mark ${nextStatus[parcel.status].replaceAll('-', ' ')}`}<ArrowRight size={14} /></button> : <span className="muted-caption">No action</span>}</td>
                </tr>)}
              </tbody></table></div>
            ) : <EmptyState title="No parcels to show" message={view === 'overview' ? 'New bookings will appear in the operations queue.' : 'Try a different search or status filter.'} icon={CheckCircle2} />}
          </section>
        </>
      )}
    </div>
  );
}
