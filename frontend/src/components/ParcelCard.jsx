import {
  MapPin,
  Weight,
  Truck,
  Zap,
  IndianRupee,
  XCircle,
  Building2,
  Calendar,
} from 'lucide-react';

// Status color-map object (required by component architecture specification)
const STATUS_COLORS = {
  booked: {
    bg: '#EFF6FF',
    text: '#1D4ED8',
    border: '#BFDBFE',
    dot: '#2563EB',
    label: 'Booked',
  },
  'in-transit': {
    bg: '#FFF7ED',
    text: '#C2410C',
    border: '#FED7AA',
    dot: '#F97316',
    label: 'In-Transit',
  },
  'out-for-delivery': {
    bg: '#FEF3C7',
    text: '#B45309',
    border: '#FDE68A',
    dot: '#D97706',
    label: 'Out for Delivery',
  },
  delivered: {
    bg: '#ECFDF5',
    text: '#047857',
    border: '#A7F3D0',
    dot: '#10B981',
    label: 'Delivered',
  },
  cancelled: {
    bg: '#FEF2F2',
    text: '#B91C1C',
    border: '#FECACA',
    dot: '#EF4444',
    label: 'Cancelled',
  },
};

const ParcelCard = ({
  trackingId,
  destinationCity,
  weightKg,
  serviceType,
  status,
  charge,
  onCancel,
  originHub,
  createdAt,
  isCancelling = false,
}) => {
  const statusStyle = STATUS_COLORS[status] || {
    bg: '#F1F5F9',
    text: '#334155',
    border: '#CBD5E1',
    dot: '#64748B',
    label: status,
  };

  const isExpress = serviceType === 'express';
  const canCancel = status === 'booked';

  const formattedDate = createdAt
    ? new Date(createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : null;

  return (
    <article className="parcel-card">
      <div className="parcel-card__header">
        <div className="parcel-card__id-group">
          <span className="parcel-card__eyebrow">Tracking ID</span>
          <h3 className="parcel-card__tracking-id">{trackingId}</h3>
        </div>

        <div className="parcel-card__badges">
          {isExpress && (
            <span className="badge-express">
              <Zap size={12} strokeWidth={2.5} />
              EXPRESS
            </span>
          )}
          <span
            className="status-badge"
            style={{
              backgroundColor: statusStyle.bg,
              color: statusStyle.text,
              borderColor: statusStyle.border,
            }}
          >
            <span
              className="status-badge__dot"
              style={{ backgroundColor: statusStyle.dot }}
              aria-hidden="true"
            />
            {statusStyle.label}
          </span>
        </div>
      </div>

      <div className="parcel-card__body">
        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">
            <MapPin size={14} /> Destination
          </span>
          <span className="parcel-card__metric-value">{destinationCity}</span>
        </div>

        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">
            <Weight size={14} /> Weight
          </span>
          <span className="parcel-card__metric-value">{weightKg} kg</span>
        </div>

        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">
            <Truck size={14} /> Service Type
          </span>
          <span className="parcel-card__metric-value parcel-card__capitalize">
            {serviceType}
          </span>
        </div>

        <div className="parcel-card__metric">
          <span className="parcel-card__metric-label">
            <IndianRupee size={14} /> Charge
          </span>
          <span className="parcel-card__metric-value parcel-card__charge">
            ₹{Number(charge).toLocaleString('en-IN')}
          </span>
        </div>
      </div>

      {(originHub || formattedDate || canCancel) && (
        <div className="parcel-card__footer">
          <div className="parcel-card__meta">
            {originHub && (
              <span className="parcel-card__meta-item">
                <Building2 size={13} />
                <span>
                  {originHub.name} ({originHub.city})
                </span>
              </span>
            )}
            {formattedDate && (
              <span className="parcel-card__meta-item">
                <Calendar size={13} />
                <span>{formattedDate}</span>
              </span>
            )}
          </div>

          {canCancel && (
            <button
              type="button"
              className="btn btn--danger-outline btn--sm"
              disabled={isCancelling}
              onClick={() => onCancel && onCancel(trackingId)}
            >
              <XCircle size={15} />
              <span>{isCancelling ? 'Cancelling...' : 'Cancel'}</span>
            </button>
          )}
        </div>
      )}
    </article>
  );
};

export default ParcelCard;
