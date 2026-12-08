import React from 'react';
import { motion } from 'framer-motion';
import { ArrowUpRight, MapPin, Scale, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { StatusBadge } from './UI';

export default function ParcelCard({ trackingId, destinationCity, weightKg, serviceType, status, charge, onCancel }) {
  return (
    <motion.article className="parcel-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} whileHover={{ y: -3 }}>
      <div className="parcel-card-top"><span className="tracking-label">TRACKING ID</span><StatusBadge status={status} /></div>
      <strong className="tracking-number">{trackingId}</strong>
      <div className="parcel-destination"><MapPin size={16} /><span>{destinationCity}</span></div>
      <div className="parcel-facts">
        <span><Scale size={14} />{weightKg} kg</span>
        <span><Truck size={14} />{serviceType} service</span>
      </div>
      <div className="parcel-card-bottom">
        <div><span className="muted-caption">Delivery charge</span><strong>₹{charge}</strong></div>
        <Link className="icon-link" to={`/parcels/${encodeURIComponent(trackingId)}`} aria-label={`View ${trackingId}`}><ArrowUpRight size={17} /></Link>
      </div>
      {status === 'booked' && onCancel && <button className="text-button cancel-link" onClick={() => onCancel(trackingId)}>Cancel booking</button>}
    </motion.article>
  );
}
