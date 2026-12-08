import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, CheckCircle2, ChevronLeft, ChevronRight, CircleAlert, PackageCheck, PackagePlus, RotateCcw, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { useAuth } from '../context/AuthContext';
import ParcelScene from '../components/ParcelScene';
import { ErrorMessage, LoadingState, PageHeading } from '../components/UI';

const steps = ['Route', 'Parcel', 'Service', 'Summary', 'Confirm'];

export default function BookParcelPage() {
  const { token } = useAuth();
  const [hubs, setHubs] = useState([]);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weight, setWeight] = useState('1');
  const [serviceType, setServiceType] = useState('standard');
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [bookingStage, setBookingStage] = useState('idle');
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/hubs').then(setHubs).catch(reason => setError(reason.message)).finally(() => setLoadingHubs(false));
  }, []);

  const selectedHub = hubs.find(hub => hub._id === originHubId);
  const estimate = useMemo(() => Math.round((50 + 20 * Number(weight || 0)) * (serviceType === 'express' ? 1.5 : 1)), [weight, serviceType]);

  function validateStep() {
    if (step === 0 && (!originHubId || !destinationCity.trim())) {
      setError('Choose an origin hub and enter a destination city.');
      return false;
    }
    if (step === 1 && (!Number.isFinite(Number(weight)) || Number(weight) < 0.1 || Number(weight) > 30)) {
      setError('Parcel weight must be between 0.1 kg and 30 kg.');
      return false;
    }
    setError('');
    return true;
  }

  function continueStep() {
    if (validateStep()) setStep(current => Math.min(current + 1, steps.length - 1));
  }

  async function submitBooking() {
    setSubmitting(true);
    setError('');
    setBookingStage('booking');
    try {
      const created = await api('/parcels', {
        token,
        method: 'POST',
        body: { originHubId, destinationCity: destinationCity.trim(), weightKg: Number(weight), serviceType }
      });
      setBooking(created);
      setBookingStage('sealing');
      window.setTimeout(() => setBookingStage('label'), 550);
      window.setTimeout(() => setBookingStage('dispatch'), 1250);
      window.setTimeout(() => setBookingStage('success'), 2300);
    } catch (reason) {
      setBookingStage('error');
      setError(reason.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (booking) {
    return (
      <div className="booking-success-page">
        <PageHeading eyebrow="BOOKING CONFIRMED" title="Your parcel is on its way." description="Your booking has been confirmed by SwiftParcel." />
        <section className="booking-success-card">
          <ParcelScene stage={bookingStage} className="success-scene" />
          <AnimatePresence mode="wait">
            <motion.div key={bookingStage} className="booking-stage-copy" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>
              <span className="success-check"><CheckCircle2 size={26} /></span>
              <h2>{bookingStage === 'success' ? 'Safely sealed. Ready to roll.' : 'Getting your shipment ready…'}</h2>
              <p>{bookingStage === 'success' ? 'Your parcel has been booked successfully.' : bookingStage === 'dispatch' ? 'Your label is on, and your delivery is being prepared.' : 'We’re preparing your label and securing the package.'}</p>
            </motion.div>
          </AnimatePresence>
          <div className="tracking-receipt">
            <span>YOUR TRACKING NUMBER</span><strong>{booking.trackingId}</strong>
            <div className="receipt-details"><span><Truck size={15} />{booking.destinationCity}</span><span>₹{booking.charge}</span></div>
          </div>
          <div className="success-actions">
            <Link className="button button-primary" to={`/track/${encodeURIComponent(booking.trackingId)}`}><PackageCheck size={17} />Track shipment<ChevronRight size={17} /></Link>
            <Link className="button button-quiet" to="/my-parcels">View my parcels</Link>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="book-page">
      <PageHeading eyebrow="SHIP WITH SWIFTPARCEL" title="Book a parcel" description="A few details, and we'll take it from here." />
      <div className="booking-layout">
        <section className="booking-form-card">
          <div className="stepper">
            {steps.map((label, index) => <div className={`stepper-item${index === step ? ' current' : ''}${index < step ? ' complete' : ''}`} key={label}><span>{index < step ? <Check size={14} /> : index + 1}</span><small>{label}</small></div>)}
          </div>
          <ErrorMessage>{error}</ErrorMessage>
          {loadingHubs ? <LoadingState label="Loading available hubs…" /> : (
            <form onSubmit={event => { event.preventDefault(); if (step < steps.length - 1) continueStep(); else submitBooking(); }}>
              {step === 0 && <motion.div className="wizard-step" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}>
                <div className="step-title"><span>STEP 01</span><h2>Where is it going?</h2><p>Choose an operational pickup hub and the destination city.</p></div>
                <label className="field-label">Origin hub<select required value={originHubId} onChange={event => setOriginHubId(event.target.value)}><option value="">Select a pickup hub</option>{hubs.map(hub => <option key={hub._id} value={hub._id} disabled={!hub.isOperational}>{hub.name} · {hub.city}{hub.isOperational ? '' : ' · Temporarily unavailable'}</option>)}</select></label>
                <label className="field-label">Destination city<input required value={destinationCity} onChange={event => setDestinationCity(event.target.value)} placeholder="e.g. Ahmedabad" autoComplete="address-level2" /></label>
                {selectedHub && <div className="route-preview"><span className="route-pin origin-pin" /><div><strong>{selectedHub.city}</strong><small>Origin · {selectedHub.name}</small></div><div className="route-dash" /><span className="route-pin destination-pin" /><div><strong>{destinationCity || 'Destination'}</strong><small>Delivery city</small></div></div>}
              </motion.div>}
              {step === 1 && <motion.div className="wizard-step" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}>
                <div className="step-title"><span>STEP 02</span><h2>Parcel details</h2><p>Tell us the weight so we can calculate your delivery charge.</p></div>
                <label className="field-label">Parcel weight<input required type="number" min="0.1" max="30" step="0.1" value={weight} onChange={event => setWeight(event.target.value)} /><span className="input-hint">From 0.1 kg up to 30 kg</span></label>
                <div className="info-note"><CircleAlert size={17} /><span>For the safety of our team, parcels above 30 kg cannot be booked online.</span></div>
              </motion.div>}
              {step === 2 && <motion.div className="wizard-step" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}>
                <div className="step-title"><span>STEP 03</span><h2>Choose your speed</h2><p>Pick the delivery service that works for you.</p></div>
                <div className="service-options">
                  {[{ id: 'standard', title: 'Standard', note: 'Reliable delivery', detail: 'Best value for everyday shipping', price: Math.round(50 + 20 * Number(weight)) }, { id: 'express', title: 'Express', note: 'Priority handling', detail: 'Faster handling for time-sensitive parcels', price: Math.round((50 + 20 * Number(weight)) * 1.5) }].map(service => (
                    <button className={`service-option${serviceType === service.id ? ' selected' : ''}`} type="button" key={service.id} onClick={() => setServiceType(service.id)}>
                      <span className="radio-mark">{serviceType === service.id && <i />}</span><span className="service-copy"><strong>{service.title}</strong><small>{service.note}</small><small>{service.detail}</small></span><b>₹{service.price}</b>
                    </button>
                  ))}
                </div>
              </motion.div>}
              {step === 3 && <motion.div className="wizard-step" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}>
                <div className="step-title"><span>STEP 04</span><h2>Review your booking</h2><p>Check the details before confirming your parcel.</p></div>
                <div className="booking-summary">
                  <div><span>FROM</span><strong>{selectedHub?.city || '—'}</strong><small>{selectedHub?.name}</small></div><div className="summary-arrow"><ChevronRight /></div><div><span>TO</span><strong>{destinationCity || '—'}</strong><small>Destination city</small></div>
                  <div className="summary-divider" /><div><span>WEIGHT</span><strong>{weight} kg</strong></div><div><span>SERVICE</span><strong className="capitalize">{serviceType}</strong></div><div className="summary-total"><span>ESTIMATED TOTAL</span><strong>₹{estimate}</strong></div>
                </div>
              </motion.div>}
              {step === 4 && <motion.div className="wizard-step final-step" initial={{ opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}>
                <span className="final-icon"><PackageCheck size={28} /></span><span className="eyebrow">STEP 05 · CONFIRM</span><h2>Ready for a smooth delivery?</h2><p>Once confirmed, your parcel booking will be submitted securely. We’ll show your tracking ID as soon as the server confirms the booking.</p>
                <div className="confirm-total"><span>{serviceType} delivery · {weight} kg</span><strong>₹{estimate}</strong></div>
              </motion.div>}
              <div className="wizard-actions">
                <button className="button button-quiet" type="button" disabled={step === 0 || submitting} onClick={() => { setError(''); setStep(current => current - 1); }}><ChevronLeft size={16} />Back</button>
                {bookingStage === 'error' && <button className="button button-quiet retry-button" type="button" onClick={() => { setError(''); setBookingStage('idle'); }}><RotateCcw size={15} />Retry</button>}
                {step < 4 ? <button className="button button-primary" type="button" onClick={continueStep}>Continue<ChevronRight size={16} /></button> : <button className="button button-primary" type="submit" disabled={submitting}>{submitting ? <><span className="button-spinner" />Submitting…</> : <><PackagePlus size={16} />Book parcel · ₹{estimate}</>}</button>}
              </div>
              {bookingStage === 'error' && <div className="booking-error-scene"><span><CircleAlert size={16} />Booking wasn't confirmed. Check the details and retry.</span><ParcelScene stage="error" className="error-mini-scene" /></div>}
            </form>
          )}
        </section>
        <aside className="booking-aside">
          <div className="aside-scene-wrap"><ParcelScene className="booking-scene" /><div className="scene-caption"><span className="scene-sparkle">✦</span><strong>Care in every delivery.</strong><small>Handled with care, from pickup to doorstep.</small></div></div>
          <div className="aside-perks"><div><CheckCircle2 size={17} /><span><strong>Live tracking</strong><small>Updates as your parcel moves</small></span></div><div><Truck size={17} /><span><strong>Trusted network</strong><small>Connected to local hubs</small></span></div></div>
        </aside>
      </div>
    </div>
  );
}
