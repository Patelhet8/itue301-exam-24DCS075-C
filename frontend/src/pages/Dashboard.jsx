import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Box, CheckCircle2, Clock3, PackageCheck, PackagePlus, Truck } from 'lucide-react';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelCard from '../components/ParcelCard';
import ParcelScene from '../components/ParcelScene';
import { EmptyState, ErrorMessage, LoadingState, PageHeading, StatCard } from '../components/UI';

function activityForLastWeek(parcels) {
  const days = Array.from({ length: 7 }, (_, index) => {
    const date = new Date();
    date.setHours(0, 0, 0, 0);
    date.setDate(date.getDate() - (6 - index));
    return date;
  });
  return days.map(date => ({
    label: date.toLocaleDateString(undefined, { weekday: 'short' }),
    count: parcels.filter(parcel => {
      const created = new Date(parcel.createdAt);
      return created >= date && created < new Date(date.getTime() + 86400000);
    }).length
  }));
}

export default function Dashboard() {
  const { token, customer } = useAuth();
  const [parcels, setParcels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/parcels/my', { token })
      .then(setParcels)
      .catch(reason => setError(reason.message))
      .finally(() => setLoading(false));
  }, [token]);

  const activity = useMemo(() => activityForLastWeek(parcels), [parcels]);
  const maxActivity = Math.max(1, ...activity.map(day => day.count));
  const active = parcels.filter(parcel => ['in-transit', 'out-for-delivery'].includes(parcel.status)).length;

  return (
    <div className="dashboard-page">
      <PageHeading eyebrow="CUSTOMER WORKSPACE" title={`Good ${new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening'}, ${customer?.name?.split(' ')[0] || 'there'}`} description="Here's the latest on your deliveries." />
      {error && <ErrorMessage>{error}</ErrorMessage>}
      <section className="welcome-hero">
        <div className="hero-copy">
          <span className="hero-overline"><span className="live-dot" /> YOUR DELIVERY DESK</span>
          <h2>Every parcel,<br /><em>right on track.</em></h2>
          <p>Book a pickup in a few clicks and follow every milestone, from our hub to their doorstep.</p>
          <Link className="button button-light" to="/book"><PackagePlus size={17} />Book a parcel<ArrowRight size={16} /></Link>
        </div>
        <ParcelScene className="hero-scene" />
        <div className="hero-orbit orbit-one" /><div className="hero-orbit orbit-two" />
      </section>

      <div className="stats-grid">
        <StatCard label="Total parcels" value={loading ? '—' : parcels.length} note="All shipments" icon={Box} tone="blue" />
        <StatCard label="Booked" value={loading ? '—' : parcels.filter(parcel => parcel.status === 'booked').length} note="Awaiting pickup" icon={Clock3} tone="orange" />
        <StatCard label="In transit" value={loading ? '—' : active} note="On the move" icon={Truck} tone="purple" />
        <StatCard label="Delivered" value={loading ? '—' : parcels.filter(parcel => parcel.status === 'delivered').length} note="Safely delivered" icon={PackageCheck} tone="green" />
      </div>

      <div className="dashboard-columns">
        <section className="panel recent-panel">
          <div className="panel-heading"><div><span className="eyebrow">YOUR SHIPMENTS</span><h2>Recent parcels</h2></div><Link className="subtle-link" to="/my-parcels">View all<ArrowRight size={15} /></Link></div>
          {loading ? <LoadingState label="Loading recent parcels…" /> : parcels.length
            ? <div className="recent-parcels">{parcels.slice(0, 2).map(parcel => <ParcelCard key={parcel.trackingId} {...parcel} />)}</div>
            : <EmptyState title="Your journey starts here" message="Book a parcel to see your shipment updates right here." action={<Link to="/book" className="text-button">Create your first booking<ArrowRight size={15} /></Link>} />}
        </section>
        <section className="panel activity-panel">
          <div className="panel-heading"><div><span className="eyebrow">LAST 7 DAYS</span><h2>Booking activity</h2></div><span className="chart-caption"><CheckCircle2 size={14} /> Based on your shipments</span></div>
          <div className="activity-chart" role="img" aria-label="Parcel bookings created over the last seven days">
            {activity.map(day => <div className="chart-column" key={day.label}><span className="chart-count">{day.count || ''}</span><div className="chart-track"><motion.div className="chart-bar" initial={{ height: 0 }} animate={{ height: `${Math.max(6, day.count / maxActivity * 100)}%` }} transition={{ duration: 0.6, delay: 0.08 }} /></div><span className="chart-day">{day.label}</span></div>)}
          </div>
          {!parcels.length && !loading && <p className="chart-empty">New bookings will appear here.</p>}
        </section>
      </div>
    </div>
  );
}
