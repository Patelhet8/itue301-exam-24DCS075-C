import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Ban, Waypoints } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ShipmentOverview from '../components/ShipmentOverview';
import { ErrorMessage, LoadingState, PageHeading } from '../components/UI';

export default function ParcelDetailsPage() {
  const { trackingId } = useParams();
  const { token } = useAuth();
  const [parcel, setParcel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/parcels/${encodeURIComponent(trackingId)}`, { token })
      .then(setParcel)
      .catch(reason => setError(reason.message))
      .finally(() => setLoading(false));
  }, [trackingId, token]);

  async function cancelBooking() {
    setError('');
    try {
      const updated = await api(`/parcels/${encodeURIComponent(trackingId)}/cancel`, { token, method: 'PATCH' });
      setParcel(updated);
    } catch (reason) {
      setError(reason.message);
    }
  }

  return (
    <div>
      <PageHeading eyebrow="PARCEL DETAILS" title="Shipment details" description="Your parcel information and delivery progress." action={<Link className="button button-quiet" to="/my-parcels"><ArrowLeft size={16} />All parcels</Link>} />
      <ErrorMessage>{error}</ErrorMessage>
      {loading ? <LoadingState label="Loading shipment details…" /> : parcel && (
        <ShipmentOverview parcel={parcel} actions={parcel.status === 'booked' && <div className="shipment-actions"><button className="button button-danger-quiet" onClick={cancelBooking}><Ban size={16} />Cancel booking</button><Link className="button button-quiet" to={`/track/${encodeURIComponent(parcel.trackingId)}`}><Waypoints size={16} />Public tracking view</Link></div>} />
      )}
    </div>
  );
}
