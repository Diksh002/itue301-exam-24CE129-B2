import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  MapPin,
  Weight,
  Zap,
  Truck,
  CheckCircle2,
  Copy,
  Check,
  AlertCircle,
  Loader2,
  ArrowRight,
  Calculator,
  Database,
} from 'lucide-react';
import { hubsApi, parcelsApi, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const BookParcelPage = () => {
  const toast = useToast();

  const [hubs, setHubs] = useState([]);
  const [hubsLoading, setHubsLoading] = useState(true);
  const [hubsError, setHubsError] = useState('');
  const [cacheHeader, setCacheHeader] = useState('');

  const [originHubId, setOriginHubId] = useState('');
  const [destinationCity, setDestinationCity] = useState('');
  const [weightKg, setWeightKg] = useState('1.5');
  const [serviceType, setServiceType] = useState('standard');

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [bookedParcel, setBookedParcel] = useState(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let isMounted = true;

    const loadHubs = async () => {
      setHubsLoading(true);
      setHubsError('');
      try {
        const res = await hubsApi.getAll();
        if (!isMounted) return;

        const fetchedHubs = res.data.hubs || [];
        setHubs(fetchedHubs);
        setCacheHeader(res.headers['x-cache'] || '');

        // Pre-select the first operational hub
        const firstOperational = fetchedHubs.find((h) => h.isOperational);
        if (firstOperational) {
          setOriginHubId(firstOperational._id);
        }
      } catch (err) {
        if (!isMounted) return;
        const msg = extractErrorMessage(err, 'Unable to load origin hubs.');
        setHubsError(msg);
      } finally {
        if (isMounted) setHubsLoading(false);
      }
    };

    loadHubs();
    return () => {
      isMounted = false;
    };
  }, []);

  // IMPORTANT: Derived estimate computed directly during render (no separate derived state)
  const parsedWeight = parseFloat(weightKg);
  const isValidWeight =
    !Number.isNaN(parsedWeight) && parsedWeight >= 0.1 && parsedWeight <= 30;
  const baseFare = 50;
  const weightFare = isValidWeight ? 20 * parsedWeight : 0;
  const standardTotal = isValidWeight ? baseFare + weightFare : null;
  const estimatedCharge =
    standardTotal !== null
      ? Math.round(serviceType === 'express' ? standardTotal * 1.5 : standardTotal)
      : null;

  const selectedHub = hubs.find((h) => h._id === originHubId);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');

    if (!originHubId) {
      setFormError('Please select an operational origin hub.');
      return;
    }
    if (selectedHub && !selectedHub.isOperational) {
      setFormError('The selected origin hub is currently non-operational. Please pick another hub.');
      return;
    }
    if (destinationCity.trim().length < 2) {
      setFormError('Please enter a valid destination city.');
      return;
    }
    if (!isValidWeight) {
      setFormError('Parcel weight must be between 0.1 kg and 30 kg.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await parcelsApi.book({
        originHubId,
        destinationCity: destinationCity.trim(),
        weightKg: parsedWeight,
        serviceType,
      });

      const createdParcel = response.data.parcel;
      setBookedParcel(createdParcel);
      toast.success(`Parcel booked! Tracking ID: ${createdParcel.trackingId}`);

      // Reset destination & weight for next booking
      setDestinationCity('');
      setWeightKg('1.5');
      setServiceType('standard');
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to book parcel.');
      setFormError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyTrackingId = async () => {
    if (!bookedParcel?.trackingId) return;
    try {
      await navigator.clipboard.writeText(bookedParcel.trackingId);
      setCopied(true);
      toast.info('Tracking ID copied to clipboard.');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not copy tracking ID.');
    }
  };

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="page-eyebrow">New Shipment</span>
            <h1 className="page-title">Book a Parcel</h1>
            <p className="page-subtitle">
              Select an active dispatch hub, enter shipment weight, and get instant tariff
              estimates backed by server-verified pricing.
            </p>
          </div>
          {cacheHeader && (
            <div className={`cache-pill cache-pill--${cacheHeader.toLowerCase()}`}>
              <Database size={14} />
              <span>Hubs Cache: {cacheHeader}</span>
            </div>
          )}
        </div>

        {bookedParcel && (
          <div className="booking-success-banner" role="status">
            <div className="booking-success-banner__left">
              <div className="booking-success-banner__icon">
                <CheckCircle2 size={26} />
              </div>
              <div>
                <h2>Shipment Confirmed &amp; Queued for Dispatch</h2>
                <p>
                  Destination: <strong>{bookedParcel.destinationCity}</strong> &bull; Weight:{' '}
                  <strong>{bookedParcel.weightKg} kg</strong> &bull; Final Charge:{' '}
                  <strong>₹{bookedParcel.charge}</strong>
                </p>
                <div className="tracking-chip-row">
                  <span className="tracking-chip">{bookedParcel.trackingId}</span>
                  <button
                    type="button"
                    className="btn btn--secondary btn--sm"
                    onClick={handleCopyTrackingId}
                  >
                    {copied ? <Check size={14} /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy ID'}</span>
                  </button>
                </div>
              </div>
            </div>
            <Link to="/my-parcels" className="btn btn--primary">
              <span>View My Parcels</span>
              <ArrowRight size={16} />
            </Link>
          </div>
        )}

        <div className="book-layout">
          {/* Booking Form */}
          <section className="card">
            <h2 className="card__title">Shipment Details</h2>
            <p className="card__subtitle">All fields are validated before dispatch scheduling.</p>

            {hubsError && (
              <div className="alert alert--error" role="alert">
                <AlertCircle size={18} />
                <span>{hubsError}</span>
              </div>
            )}

            {formError && (
              <div className="alert alert--error" role="alert">
                <AlertCircle size={18} />
                <span>{formError}</span>
              </div>
            )}

            <form className="form" onSubmit={handleSubmit} noValidate>
              <div className="form-group">
                <label htmlFor="origin-hub" className="form-label">
                  Origin Hub
                </label>
                <div className="input-wrapper">
                  <Building2 size={17} className="input-icon" />
                  <select
                    id="origin-hub"
                    className="form-input form-input--with-icon form-select"
                    value={originHubId}
                    onChange={(e) => setOriginHubId(e.target.value)}
                    disabled={hubsLoading || hubs.length === 0}
                    required
                  >
                    {hubsLoading ? (
                      <option value="">Loading hubs from database...</option>
                    ) : hubs.length === 0 ? (
                      <option value="">No hubs available</option>
                    ) : (
                      <>
                        <option value="">-- Select Origin Hub --</option>
                        {hubs.map((hub) => (
                          <option
                            key={hub._id}
                            value={hub._id}
                            disabled={!hub.isOperational}
                          >
                            {hub.name} — {hub.city} ({hub.pincode})
                            {!hub.isOperational ? ' [Non-Operational]' : ''}
                          </option>
                        ))}
                      </>
                    )}
                  </select>
                </div>
                <span className="form-hint">
                  Non-operational hubs are greyed out and blocked from new dispatches.
                </span>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="destination-city" className="form-label">
                    Destination City
                  </label>
                  <div className="input-wrapper">
                    <MapPin size={17} className="input-icon" />
                    <input
                      id="destination-city"
                      type="text"
                      className="form-input form-input--with-icon"
                      placeholder="e.g. Pune, Hyderabad, Jaipur"
                      value={destinationCity}
                      onChange={(e) => setDestinationCity(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="parcel-weight" className="form-label">
                    Weight (kg)
                  </label>
                  <div className="input-wrapper">
                    <Weight size={17} className="input-icon" />
                    <input
                      id="parcel-weight"
                      type="number"
                      min="0.1"
                      max="30"
                      step="0.1"
                      className="form-input form-input--with-icon"
                      placeholder="0.1 - 30.0"
                      value={weightKg}
                      onChange={(e) => setWeightKg(e.target.value)}
                      required
                    />
                  </div>
                  <span className="form-hint">Allowed range: 0.1 kg to 30 kg</span>
                </div>
              </div>

              <div className="form-group">
                <span className="form-label">Service Tier</span>
                <div className="service-tier-grid">
                  <label
                    className={`service-option ${
                      serviceType === 'standard' ? 'service-option--selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="serviceType"
                      value="standard"
                      checked={serviceType === 'standard'}
                      onChange={() => setServiceType('standard')}
                    />
                    <div className="service-option__top">
                      <span className="service-option__icon">
                        <Truck size={18} />
                      </span>
                      <span className="service-option__tag">1x Rate</span>
                    </div>
                    <strong>Standard Ground</strong>
                    <p>Reliable 3–5 business day transit across hubs.</p>
                  </label>

                  <label
                    className={`service-option service-option--express ${
                      serviceType === 'express' ? 'service-option--selected' : ''
                    }`}
                  >
                    <input
                      type="radio"
                      name="serviceType"
                      value="express"
                      checked={serviceType === 'express'}
                      onChange={() => setServiceType('express')}
                    />
                    <div className="service-option__top">
                      <span className="service-option__icon service-option__icon--accent">
                        <Zap size={18} />
                      </span>
                      <span className="service-option__tag service-option__tag--accent">
                        1.5x Priority
                      </span>
                    </div>
                    <strong>Express Air Priority</strong>
                    <p>Expedited 24–48 hour delivery with priority handling.</p>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--full btn--lg"
                disabled={submitting || hubsLoading}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    <span>Booking Shipment...</span>
                  </>
                ) : (
                  <>
                    <span>Confirm &amp; Book Parcel</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>
          </section>

          {/* Live Charge Estimator Card */}
          <aside className="estimate-card" aria-label="Live Charge Estimate">
            <div className="estimate-card__header">
              <div className="estimate-card__icon">
                <Calculator size={20} />
              </div>
              <div>
                <h2>Live Tariff Estimate</h2>
                <p>Calculated instantaneously as you type</p>
              </div>
            </div>

            <div className="estimate-breakdown">
              <div className="estimate-row">
                <span>Base Handling Fee</span>
                <strong>₹50</strong>
              </div>
              <div className="estimate-row">
                <span>
                  Weight Charge ({isValidWeight ? `${parsedWeight} kg` : '—'} × ₹20)
                </span>
                <strong>
                  {isValidWeight ? `₹${weightFare.toFixed(2)}` : '—'}
                </strong>
              </div>
              <div className="estimate-row">
                <span>Service Multiplier</span>
                <strong>
                  {serviceType === 'express' ? '1.5× (Express)' : '1.0× (Standard)'}
                </strong>
              </div>
            </div>

            <div className="estimate-total">
              <div>
                <span className="estimate-total__label">Estimated Payable</span>
                <span className="estimate-total__note">Rounded to nearest rupee</span>
              </div>
              <div className="estimate-total__amount">
                {estimatedCharge !== null
                  ? `₹${estimatedCharge.toLocaleString('en-IN')}`
                  : '₹—'}
              </div>
            </div>

            <div className="estimate-info-box">
              <p>
                <strong>Server-Verified Billing:</strong> Final charge is always recomputed
                securely on the SwiftParcel backend using the formula{' '}
                <code>₹50 + ₹20 × weightKg</code> (×1.5 for Express).
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
};

export default BookParcelPage;
