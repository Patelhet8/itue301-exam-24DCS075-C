import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, SlidersHorizontal } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import { EmptyState, ErrorMessage, LoadingState, PageHeading } from '../components/UI';

const filters = ['all', 'booked', 'in-transit', 'out-for-delivery', 'delivered', 'cancelled'];

export default function MyParcelsPage() {
  const { token } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    api('/parcels/my', { token })
      .then(setParcels)
      .catch(reason => setError(reason.message))
      .finally(() => setLoading(false));
  }, [token]);

  async function cancel(trackingId) {
    setError('');
    try {
      const updated = await api(`/parcels/${encodeURIComponent(trackingId)}/cancel`, { token, method: 'PATCH' });
      setParcels(current => current.map(parcel => parcel.trackingId === trackingId ? updated : parcel));
    } catch (reason) {
      setError(reason.message);
    }
  }

  const visible = useMemo(() => parcels.filter(parcel => {
    const matchesStatus = filter === 'all' || parcel.status === filter;
    const matchesQuery = `${parcel.trackingId} ${parcel.destinationCity}`.toLowerCase().includes(query.toLowerCase().trim());
    return matchesStatus && matchesQuery;
  }), [parcels, filter, query]);

  return (
    <div>
      <PageHeading eyebrow="SHIPMENT HISTORY" title="My parcels" description="Keep an eye on every shipment, all in one place." action={<Link className="button button-primary" to="/book">+ Book a parcel</Link>} />
      <ErrorMessage>{error}</ErrorMessage>
      <section className="parcel-toolbar">
        <div className="parcel-search"><Search size={17} /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Search tracking ID or destination" aria-label="Search parcels" /></div>
        <div className="toolbar-label"><SlidersHorizontal size={15} />Filter by status</div>
        <div className="filter-pills" role="group" aria-label="Filter parcels by status">
          {filters.map(status => <button key={status} className={`filter-pill${filter === status ? ' selected' : ''}`} onClick={() => setFilter(status)}>{status === 'all' ? 'All shipments' : status.replaceAll('-', ' ')}</button>)}
        </div>
      </section>
      {loading ? <LoadingState label="Loading your parcels…" /> : visible.length
        ? <div className="parcel-grid">{visible.map(parcel => <ParcelCard key={parcel.trackingId} {...parcel} onCancel={cancel} />)}</div>
        : <EmptyState title={query || filter !== 'all' ? 'No matching parcels' : 'No parcels just yet'} message={query || filter !== 'all' ? 'Try another search or status filter.' : 'Your shipment history will show up here once you book a parcel.'} action={!parcels.length && <Link className="button button-primary" to="/book">Book your first parcel</Link>} />}
    </div>
  );
}
