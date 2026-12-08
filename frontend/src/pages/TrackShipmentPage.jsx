import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Search, Waypoints } from 'lucide-react';
import { api } from '../api';
import ShipmentOverview from '../components/ShipmentOverview';
import { EmptyState, ErrorMessage, LoadingState, PageHeading } from '../components/UI';

export default function TrackShipmentPage() {
  const { trackingId: routeTrackingId } = useParams();
  const navigate = useNavigate();
  const [trackingId, setTrackingId] = useState(routeTrackingId || '');
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState('');

  async function search(id) {
    const value = id.trim();
    if (!value) {
      setError('Enter a tracking number to continue.');
      return;
    }
    setError('');
    setParcel(null);
    setLoading(true);
    setSearched(true);
    try {
      const result = await api(`/parcels/track/${encodeURIComponent(value)}`);
      setParcel(result);
    } catch (reason) {
      setError(reason.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (routeTrackingId) {
      setTrackingId(routeTrackingId);
      search(routeTrackingId);
    }
  }, [routeTrackingId]);

  function submit(event) {
    event.preventDefault();
    const value = trackingId.trim();
    if (!value) {
      search(value);
      return;
    }
    if (value === routeTrackingId) search(value);
    else navigate(`/track/${encodeURIComponent(value)}`, { replace: true });
  }

  return (
    <div className="track-page">
      <PageHeading eyebrow="SHIPMENT VISIBILITY" title="Track a shipment" description="Enter the tracking number from your booking confirmation." />
      <form className="tracking-search-card" onSubmit={submit}>
        <span className="tracking-search-icon"><Waypoints size={20} /></span>
        <label><span>Tracking number</span><input value={trackingId} onChange={event => setTrackingId(event.target.value)} placeholder="e.g. SP…" aria-label="Tracking number" /></label>
        <button className="button button-primary" disabled={loading}>{loading ? <><span className="button-spinner" />Searching</> : <><Search size={16} />Track parcel</>}</button>
      </form>
      <ErrorMessage>{error}</ErrorMessage>
      {loading && <LoadingState label="Looking up the latest shipment status…" />}
      {!loading && parcel && <ShipmentOverview parcel={parcel} />}
      {!loading && searched && !parcel && !error && <EmptyState title="Shipment not found" message="Double-check the tracking number and try again." />}
      {!loading && !searched && <div className="tracking-help"><span>Need a tracking number?</span><p>Sign in to find all your shipments in <Link to="/my-parcels">My parcels</Link>.</p></div>}
    </div>
  );
}
