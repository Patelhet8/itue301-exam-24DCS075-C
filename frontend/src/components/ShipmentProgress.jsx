import React from 'react';
import { Check, CircleDot, MapPin, PackageCheck, Route } from 'lucide-react';

const milestones = [
  { status: 'booked', title: 'Booking confirmed', description: 'Your parcel has been registered with SwiftParcel.', icon: PackageCheck },
  { status: 'in-transit', title: 'In transit', description: 'Your parcel is moving through our delivery network.', icon: Route },
  { status: 'out-for-delivery', title: 'Out for delivery', description: 'Your parcel is on its final delivery route.', icon: MapPin },
  { status: 'delivered', title: 'Delivered', description: 'Your parcel has reached its destination.', icon: Check }
];

export default function ShipmentProgress({ parcel }) {
  const history = parcel.statusHistory || [];
  const currentIndex = milestones.findIndex(item => item.status === parcel.status);
  const cancelled = parcel.status === 'cancelled';
  const bookingDate = history.find(item => item.status === 'booked')?.changedAt || parcel.createdAt;

  if (cancelled) {
    const cancellation = history.find(item => item.status === 'cancelled')?.changedAt || parcel.updatedAt;
    return (
      <div className="shipment-timeline">
        <TimelineItem title="Booking confirmed" description="Your parcel was registered." date={bookingDate} state="complete" icon={PackageCheck} />
        <TimelineItem title="Booking cancelled" description="This shipment will not be collected." date={cancellation} state="cancelled" icon={CircleDot} last />
      </div>
    );
  }

  return (
    <div className="shipment-timeline">
      {milestones.map((milestone, index) => {
        const event = history.find(item => item.status === milestone.status);
        const state = index < currentIndex ? 'complete' : index === currentIndex ? 'current' : 'upcoming';
        const date = event?.changedAt || (index === currentIndex ? parcel.updatedAt : index === 0 ? bookingDate : null);
        return <TimelineItem key={milestone.status} {...milestone} date={date} state={state} last={index === milestones.length - 1} />;
      })}
    </div>
  );
}

function TimelineItem({ title, description, date, state, icon: Icon, last }) {
  return (
    <div className={`timeline-item timeline-${state}${last ? ' last' : ''}`}>
      <div className="timeline-rail"><span className="timeline-node">{state === 'complete' ? <Check size={13} /> : <Icon size={14} />}</span></div>
      <div className="timeline-copy"><div className="timeline-heading"><strong>{title}</strong>{date && <time>{new Date(date).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}</time>}</div><p>{description}</p></div>
    </div>
  );
}
