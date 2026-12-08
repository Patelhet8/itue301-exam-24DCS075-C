import React from 'react';
import { ArrowRight, MapPin, Scale, Truck } from 'lucide-react';
import { StatusBadge } from './UI';
import ShipmentProgress from './ShipmentProgress';

export default function ShipmentOverview({ parcel, actions }) {
  const hub = typeof parcel.originHubId === 'object' ? parcel.originHubId : null;
  return (
    <div className="shipment-overview">
      <section className="tracking-summary panel">
        <div className="tracking-summary-head"><div><span className="eyebrow">TRACKING NUMBER</span><h2>{parcel.trackingId}</h2></div><StatusBadge status={parcel.status} /></div>
        <div className="route-card">
          <div className="route-stop"><span className="route-pin origin-pin" /><span><small>ORIGIN HUB</small><strong>{hub?.city || 'Origin hub'}</strong><em>{hub?.name || 'Hub details unavailable'}</em></span></div>
          <div className="route-connector"><span /><ArrowRight size={17} /></div>
          <div className="route-stop"><span className="route-pin destination-pin" /><span><small>DESTINATION</small><strong>{parcel.destinationCity}</strong><em>Delivery city</em></span></div>
        </div>
        <div className="shipment-facts">
          <div><Scale size={17} /><span><small>WEIGHT</small><strong>{parcel.weightKg} kg</strong></span></div>
          <div><Truck size={17} /><span><small>SERVICE</small><strong className="capitalize">{parcel.serviceType}</strong></span></div>
          <div><MapPin size={17} /><span><small>CHARGE</small><strong>₹{parcel.charge}</strong></span></div>
        </div>
        {parcel.estimatedDeliveryDate&&<p>Estimated delivery: {new Date(parcel.estimatedDeliveryDate).toLocaleDateString()}</p>}{parcel.currentLocation&&<a target="_blank" rel="noreferrer" href={`https://www.google.com/maps/search/?api=1&query=${parcel.currentLocation.latitude},${parcel.currentLocation.longitude}`}>View last GPS location on Google Maps</a>}{actions}
      </section>
      <section className="timeline-panel panel">
        <div className="panel-heading"><div><span className="eyebrow">SHIPMENT UPDATES</span><h2>Delivery progress</h2></div></div>
        <ShipmentProgress parcel={parcel} />
        <p className="tracking-disclaimer">Progress is based on status updates recorded by SwiftParcel. {parcel.currentLocation ? `Last GPS report: ${new Date(parcel.lastLocationUpdate).toLocaleString()}` : "No live GPS location is available for this shipment."}</p>
      </section>
    </div>
  );
}
