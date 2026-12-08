import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  PlusCircle,
  RefreshCw,
  AlertCircle,
  Truck,
  CheckCircle2,
  IndianRupee,
  Inbox,
} from 'lucide-react';
import { parcelsApi, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import ParcelCard from '../components/ParcelCard';

const STATUS_FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'booked', label: 'Booked' },
  { key: 'in-transit', label: 'In-transit' },
  { key: 'out-for-delivery', label: 'Out-for-delivery' },
  { key: 'delivered', label: 'Delivered' },
  { key: 'cancelled', label: 'Cancelled' },
];

const MyParcelsPage = () => {
  const toast = useToast();

  const [parcels, setParcels] = useState([]);
  const [activeFilter, setActiveFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [cancellingTrackingId, setCancellingTrackingId] = useState(null);

  const fetchParcels = async () => {
    setLoading(true);
    setError('');
    try {
      const response = await parcelsApi.getMy();
      setParcels(response.data.parcels || []);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to fetch your parcels.');
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initialLoad = async () => {
      try {
        const response = await parcelsApi.getMy();
        if (!isMounted) return;
        setParcels(response.data.parcels || []);
        setError('');
      } catch (err) {
        if (!isMounted) return;
        setError(extractErrorMessage(err, 'Failed to fetch your parcels.'));
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    initialLoad();
    return () => {
      isMounted = false;
    };
  }, []);

  // Updates ONLY the cancelled parcel in React state from API response without re-fetching all parcels
  const handleCancelParcel = async (trackingId) => {
    const targetParcel = parcels.find((p) => p.trackingId === trackingId);
    if (!targetParcel) return;

    setCancellingTrackingId(trackingId);
    try {
      const response = await parcelsApi.cancel(targetParcel._id);
      const updatedParcel = response.data.parcel;

      setParcels((prevParcels) =>
        prevParcels.map((item) =>
          item._id === updatedParcel._id ? updatedParcel : item
        )
      );

      toast.success(`Parcel ${trackingId} has been cancelled.`);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Unable to cancel parcel.');
      toast.error(msg);
    } finally {
      setCancellingTrackingId(null);
    }
  };

  // Derived metrics & filtered parcels computed during render
  const filteredParcels =
    activeFilter === 'all'
      ? parcels
      : parcels.filter((p) => p.status === activeFilter);

  const activeCount = parcels.filter((p) =>
    ['booked', 'in-transit', 'out-for-delivery'].includes(p.status)
  ).length;
  const deliveredCount = parcels.filter((p) => p.status === 'delivered').length;
  const totalSpend = parcels
    .filter((p) => p.status !== 'cancelled')
    .reduce((sum, p) => sum + (Number(p.charge) || 0), 0);

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="page-eyebrow">Customer Dashboard</span>
            <h1 className="page-title">My Parcels</h1>
            <p className="page-subtitle">
              Track your shipments in real time, filter by delivery stage, or cancel booked orders.
            </p>
          </div>
          <div className="page-header__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={fetchParcels}
              disabled={loading}
            >
              <RefreshCw size={16} className={loading ? 'spin' : ''} />
              <span>Refresh</span>
            </button>
            <Link to="/book" className="btn btn--primary">
              <PlusCircle size={16} />
              <span>Book New Parcel</span>
            </Link>
          </div>
        </div>

        {/* Summary KPI Strip */}
        <section className="kpi-grid" aria-label="Shipment Summary">
          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--blue">
              <Package size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Total Shipments</span>
              <strong className="kpi-card__value">{parcels.length}</strong>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--orange">
              <Truck size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Active In-Progress</span>
              <strong className="kpi-card__value">{activeCount}</strong>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--green">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Delivered</span>
              <strong className="kpi-card__value">{deliveredCount}</strong>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--navy">
              <IndianRupee size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Active Spend</span>
              <strong className="kpi-card__value">
                ₹{totalSpend.toLocaleString('en-IN')}
              </strong>
            </div>
          </div>
        </section>

        {/* Status Filter Pills */}
        <div className="filter-bar" role="tablist" aria-label="Filter parcels by status">
          {STATUS_FILTERS.map((filter) => {
            const count =
              filter.key === 'all'
                ? parcels.length
                : parcels.filter((p) => p.status === filter.key).length;

            return (
              <button
                key={filter.key}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter.key}
                className={`filter-pill ${
                  activeFilter === filter.key ? 'filter-pill--active' : ''
                }`}
                onClick={() => setActiveFilter(filter.key)}
              >
                <span>{filter.label}</span>
                <span className="filter-pill__count">{count}</span>
              </button>
            );
          })}
        </div>

        {/* Content States */}
        {loading ? (
          <div className="loading-grid" aria-busy="true" aria-label="Loading parcels">
            {[1, 2, 3].map((n) => (
              <div key={n} className="skeleton-card" />
            ))}
          </div>
        ) : error ? (
          <div className="state-box state-box--error" role="alert">
            <AlertCircle size={32} />
            <h3>Unable to Load Shipments</h3>
            <p>{error}</p>
            <button type="button" className="btn btn--primary" onClick={fetchParcels}>
              Try Again
            </button>
          </div>
        ) : filteredParcels.length === 0 ? (
          <div className="state-box">
            <Inbox size={36} />
            <h3>
              {parcels.length === 0
                ? 'No Parcels Booked Yet'
                : `No Parcels with "${activeFilter}" Status`}
            </h3>
            <p>
              {parcels.length === 0
                ? 'Book your first courier shipment to receive an instant tracking ID and live status updates.'
                : 'Try selecting a different status filter above to inspect your other shipments.'}
            </p>
            {parcels.length === 0 ? (
              <Link to="/book" className="btn btn--primary">
                <PlusCircle size={16} />
                <span>Book Your First Parcel</span>
              </Link>
            ) : (
              <button
                type="button"
                className="btn btn--secondary"
                onClick={() => setActiveFilter('all')}
              >
                Show All Parcels
              </button>
            )}
          </div>
        ) : (
          <div className="parcels-grid">
            {filteredParcels.map((parcel) => (
              <ParcelCard
                key={parcel._id}
                trackingId={parcel.trackingId}
                destinationCity={parcel.destinationCity}
                weightKg={parcel.weightKg}
                serviceType={parcel.serviceType}
                status={parcel.status}
                charge={parcel.charge}
                onCancel={handleCancelParcel}
                originHub={parcel.originHubId}
                createdAt={parcel.createdAt}
                isCancelling={cancellingTrackingId === parcel.trackingId}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyParcelsPage;
