import { useState, useEffect } from 'react';
import {
  ShieldCheck,
  Package,
  Building2,
  ArrowRight,
  RefreshCw,
  Search,
  Database,
  Power,
  AlertCircle,
  CheckCircle2,
  Zap,
  Loader2,
} from 'lucide-react';
import { parcelsApi, hubsApi, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';

const NEXT_STATUS_MAP = {
  booked: 'in-transit',
  'in-transit': 'out-for-delivery',
  'out-for-delivery': 'delivered',
};

const STATUS_BADGE_STYLES = {
  booked: { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' },
  'in-transit': { bg: '#FFF7ED', color: '#C2410C', border: '#FED7AA' },
  'out-for-delivery': { bg: '#FEF3C7', color: '#B45309', border: '#FDE68A' },
  delivered: { bg: '#ECFDF5', color: '#047857', border: '#A7F3D0' },
  cancelled: { bg: '#FEF2F2', color: '#B91C1C', border: '#FECACA' },
};

const AgentPanel = () => {
  const toast = useToast();

  const [activeTab, setActiveTab] = useState('parcels'); // 'parcels' | 'hubs'
  const [parcels, setParcels] = useState([]);
  const [hubs, setHubs] = useState([]);
  const [hubsCacheStatus, setHubsCacheStatus] = useState('');

  const [loadingParcels, setLoadingParcels] = useState(true);
  const [loadingHubs, setLoadingHubs] = useState(true);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updatingParcelId, setUpdatingParcelId] = useState(null);
  const [togglingHubId, setTogglingHubId] = useState(null);

  const loadParcels = async () => {
    setLoadingParcels(true);
    try {
      const res = await parcelsApi.getAll();
      setParcels(res.data.parcels || []);
      setError('');
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to fetch parcels for dispatch.'));
    } finally {
      setLoadingParcels(false);
    }
  };

  const loadHubs = async () => {
    setLoadingHubs(true);
    try {
      const res = await hubsApi.getAll();
      setHubs(res.data.hubs || []);
      setHubsCacheStatus(res.headers['x-cache'] || '');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load hubs.'));
    } finally {
      setLoadingHubs(false);
    }
  };

  useEffect(() => {
    let isMounted = true;

    const initialFetch = async () => {
      try {
        const [parcelsRes, hubsRes] = await Promise.all([
          parcelsApi.getAll(),
          hubsApi.getAll(),
        ]);
        if (!isMounted) return;
        setParcels(parcelsRes.data.parcels || []);
        setHubs(hubsRes.data.hubs || []);
        setHubsCacheStatus(hubsRes.headers['x-cache'] || '');
        setError('');
      } catch (err) {
        if (!isMounted) return;
        setError(extractErrorMessage(err, 'Failed to load dispatch data.'));
      } finally {
        if (isMounted) {
          setLoadingParcels(false);
          setLoadingHubs(false);
        }
      }
    };

    initialFetch();
    return () => {
      isMounted = false;
    };
  }, []);

  const handleAdvanceStatus = async (parcel) => {
    const nextStatus = NEXT_STATUS_MAP[parcel.status];
    if (!nextStatus) return;

    setUpdatingParcelId(parcel._id);
    try {
      const res = await parcelsApi.updateStatus(parcel._id, nextStatus);
      const updated = res.data.parcel;

      setParcels((prev) => prev.map((p) => (p._id === updated._id ? updated : p)));
      toast.success(`Parcel ${updated.trackingId} advanced to "${updated.status}".`);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to advance parcel status.'));
    } finally {
      setUpdatingParcelId(null);
    }
  };

  const handleToggleHub = async (hub) => {
    setTogglingHubId(hub._id);
    try {
      const nextOperational = !hub.isOperational;
      const res = await hubsApi.updateStatus(hub._id, nextOperational);
      const updatedHub = res.data.hub;

      setHubs((prev) => prev.map((h) => (h._id === updatedHub._id ? updatedHub : h)));
      setHubsCacheStatus('INVALIDATED');
      toast.success(
        `${updatedHub.name} marked ${
          updatedHub.isOperational ? 'Operational' : 'Non-Operational'
        } (hubs:all cache invalidated).`
      );
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update hub operational status.'));
    } finally {
      setTogglingHubId(null);
    }
  };

  const filteredParcels = parcels.filter((parcel) => {
    const matchesStatus = statusFilter === 'all' || parcel.status === statusFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      parcel.trackingId.toLowerCase().includes(q) ||
      parcel.destinationCity.toLowerCase().includes(q) ||
      (parcel.customerId?.name || '').toLowerCase().includes(q) ||
      (parcel.customerId?.email || '').toLowerCase().includes(q);
    return matchesStatus && matchesQuery;
  });

  const operationalHubCount = hubs.filter((h) => h.isOperational).length;
  const actionableParcelCount = parcels.filter((p) => Boolean(NEXT_STATUS_MAP[p.status])).length;

  return (
    <div className="page">
      <div className="container">
        <div className="page-header">
          <div>
            <span className="page-eyebrow page-eyebrow--accent">
              <ShieldCheck size={14} /> Agent Operations Console (Lazy Chunk)
            </span>
            <h1 className="page-title">Dispatch &amp; Hub Management</h1>
            <p className="page-subtitle">
              Progress customer parcels along verified single-step logistics stages and toggle hub
              availability in real time.
            </p>
          </div>
          <div className="page-header__actions">
            <button
              type="button"
              className="btn btn--secondary"
              onClick={() => {
                loadParcels();
                loadHubs();
              }}
            >
              <RefreshCw size={16} />
              <span>Sync Data</span>
            </button>
          </div>
        </div>

        {/* Agent KPI Summary */}
        <section className="kpi-grid" aria-label="Operations Metrics">
          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--blue">
              <Package size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Total Network Parcels</span>
              <strong className="kpi-card__value">{parcels.length}</strong>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--orange">
              <ArrowRight size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Pending Progression</span>
              <strong className="kpi-card__value">{actionableParcelCount}</strong>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--green">
              <Building2 size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Operational Hubs</span>
              <strong className="kpi-card__value">
                {operationalHubCount} / {hubs.length}
              </strong>
            </div>
          </div>

          <div className="kpi-card">
            <div className="kpi-card__icon kpi-card__icon--navy">
              <Database size={20} />
            </div>
            <div>
              <span className="kpi-card__label">Hub Cache State</span>
              <strong className="kpi-card__value">{hubsCacheStatus || '—'}</strong>
            </div>
          </div>
        </section>

        {/* Section Tabs */}
        <div className="panel-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'parcels'}
            className={`panel-tab ${activeTab === 'parcels' ? 'panel-tab--active' : ''}`}
            onClick={() => setActiveTab('parcels')}
          >
            <Package size={16} />
            <span>Parcel Status Queue ({parcels.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'hubs'}
            className={`panel-tab ${activeTab === 'hubs' ? 'panel-tab--active' : ''}`}
            onClick={() => setActiveTab('hubs')}
          >
            <Building2 size={16} />
            <span>Hub Network Control ({hubs.length})</span>
          </button>
        </div>

        {/* PARCEL MANAGEMENT SECTION */}
        {activeTab === 'parcels' && (
          <section className="card">
            <div className="toolbar">
              <div className="input-wrapper toolbar__search">
                <Search size={16} className="input-icon" />
                <input
                  type="text"
                  className="form-input form-input--with-icon"
                  placeholder="Search tracking ID, city, or customer..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <select
                className="form-input form-select toolbar__select"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                aria-label="Filter parcels by status"
              >
                <option value="all">All Statuses</option>
                <option value="booked">Booked</option>
                <option value="in-transit">In-Transit</option>
                <option value="out-for-delivery">Out-for-Delivery</option>
                <option value="delivered">Delivered</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            {error && (
              <div className="alert alert--error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            {loadingParcels ? (
              <div className="center-loader">
                <Loader2 size={24} className="spin" />
                <span>Loading network shipments...</span>
              </div>
            ) : filteredParcels.length === 0 ? (
              <div className="state-box">
                <Package size={32} />
                <h3>No Matching Parcels</h3>
                <p>Booked customer parcels will appear here for step-by-step dispatch progression.</p>
              </div>
            ) : (
              <>
                {/* Desktop table view */}
                <div className="table-responsive desktop-only">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Tracking ID</th>
                        <th>Customer</th>
                        <th>Route</th>
                        <th>Specs</th>
                        <th>Status</th>
                        <th className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredParcels.map((parcel) => {
                        const nextStatus = NEXT_STATUS_MAP[parcel.status];
                        const badge = STATUS_BADGE_STYLES[parcel.status] || {};
                        return (
                          <tr key={parcel._id}>
                            <td>
                              <div className="mono-id">{parcel.trackingId}</div>
                              {parcel.serviceType === 'express' && (
                                <span className="badge-express badge-express--xs">
                                  <Zap size={10} /> EXPRESS
                                </span>
                              )}
                            </td>
                            <td>
                              <div className="cell-strong">
                                {parcel.customerId?.name || 'Customer'}
                              </div>
                              <div className="cell-sub">{parcel.customerId?.email || ''}</div>
                            </td>
                            <td>
                              <div className="cell-strong">{parcel.destinationCity}</div>
                              <div className="cell-sub">
                                From: {parcel.originHubId?.city || 'Hub'}
                              </div>
                            </td>
                            <td>
                              <div className="cell-strong">₹{parcel.charge}</div>
                              <div className="cell-sub">
                                {parcel.weightKg} kg &bull; {parcel.serviceType}
                              </div>
                            </td>
                            <td>
                              <span
                                className="status-badge"
                                style={{
                                  backgroundColor: badge.bg,
                                  color: badge.color,
                                  borderColor: badge.border,
                                }}
                              >
                                {parcel.status}
                              </span>
                            </td>
                            <td className="text-right">
                              {nextStatus ? (
                                <button
                                  type="button"
                                  className="btn btn--primary btn--sm"
                                  disabled={updatingParcelId === parcel._id}
                                  onClick={() => handleAdvanceStatus(parcel)}
                                >
                                  {updatingParcelId === parcel._id ? (
                                    <Loader2 size={14} className="spin" />
                                  ) : (
                                    <ArrowRight size={14} />
                                  )}
                                  <span>Mark {nextStatus}</span>
                                </button>
                              ) : (
                                <span className="terminal-label">
                                  {parcel.status === 'delivered' ? (
                                    <>
                                      <CheckCircle2 size={14} /> Completed
                                    </>
                                  ) : (
                                    'Cancelled'
                                  )}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Mobile card view (prevents horizontal overflow on phones/tablets) */}
                <div className="mobile-parcel-list mobile-only">
                  {filteredParcels.map((parcel) => {
                    const nextStatus = NEXT_STATUS_MAP[parcel.status];
                    const badge = STATUS_BADGE_STYLES[parcel.status] || {};
                    return (
                      <div key={parcel._id} className="agent-mobile-card">
                        <div className="agent-mobile-card__top">
                          <div>
                            <div className="mono-id">{parcel.trackingId}</div>
                            <div className="cell-sub">
                              {parcel.customerId?.name || 'Customer'}
                            </div>
                          </div>
                          <span
                            className="status-badge"
                            style={{
                              backgroundColor: badge.bg,
                              color: badge.color,
                              borderColor: badge.border,
                            }}
                          >
                            {parcel.status}
                          </span>
                        </div>

                        <div className="agent-mobile-card__meta">
                          <span>
                            <strong>Destination:</strong> {parcel.destinationCity}
                          </span>
                          <span>
                            <strong>Origin:</strong> {parcel.originHubId?.city || 'Hub'}
                          </span>
                          <span>
                            <strong>Weight:</strong> {parcel.weightKg} kg ({parcel.serviceType})
                          </span>
                          <span>
                            <strong>Charge:</strong> ₹{parcel.charge}
                          </span>
                        </div>

                        {nextStatus && (
                          <button
                            type="button"
                            className="btn btn--primary btn--full btn--sm"
                            disabled={updatingParcelId === parcel._id}
                            onClick={() => handleAdvanceStatus(parcel)}
                          >
                            {updatingParcelId === parcel._id ? (
                              <Loader2 size={14} className="spin" />
                            ) : (
                              <ArrowRight size={14} />
                            )}
                            <span>Advance to {nextStatus}</span>
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              </>
            )}
          </section>
        )}

        {/* HUB MANAGEMENT SECTION */}
        {activeTab === 'hubs' && (
          <section className="card">
            <div className="hubs-toolbar">
              <div>
                <h2 className="card__title">Regional Logistics Hubs</h2>
                <p className="card__subtitle">
                  Toggling any hub invalidates the <code>hubs:all</code> node-cache entry. Click
                  &ldquo;Test Cache Fetch&rdquo; to observe MISS → HIT behavior live.
                </p>
              </div>
              <button
                type="button"
                className="btn btn--secondary btn--sm"
                onClick={loadHubs}
                disabled={loadingHubs}
              >
                <Database size={15} />
                <span>Test Cache Fetch ({hubsCacheStatus || 'N/A'})</span>
              </button>
            </div>

            {loadingHubs ? (
              <div className="center-loader">
                <Loader2 size={24} className="spin" />
                <span>Loading regional hubs...</span>
              </div>
            ) : (
              <div className="hubs-grid">
                {hubs.map((hub) => (
                  <article
                    key={hub._id}
                    className={`hub-card ${!hub.isOperational ? 'hub-card--offline' : ''}`}
                  >
                    <div className="hub-card__header">
                      <div>
                        <h3>{hub.name}</h3>
                        <p>
                          {hub.city} &bull; Pincode <strong>{hub.pincode}</strong>
                        </p>
                      </div>
                      <span
                        className={`hub-status-pill ${
                          hub.isOperational
                            ? 'hub-status-pill--online'
                            : 'hub-status-pill--offline'
                        }`}
                      >
                        <span className="hub-status-pill__dot" />
                        {hub.isOperational ? 'Operational' : 'Non-Operational'}
                      </span>
                    </div>

                    <div className="hub-card__footer">
                      <span className="hub-card__hint">
                        {hub.isOperational
                          ? 'Accepting new customer bookings'
                          : 'Blocked from new parcel dispatches'}
                      </span>
                      <button
                        type="button"
                        className={`btn btn--sm ${
                          hub.isOperational ? 'btn--danger-outline' : 'btn--success'
                        }`}
                        disabled={togglingHubId === hub._id}
                        onClick={() => handleToggleHub(hub)}
                      >
                        <Power size={14} />
                        <span>
                          {togglingHubId === hub._id
                            ? 'Updating...'
                            : hub.isOperational
                            ? 'Deactivate Hub'
                            : 'Activate Hub'}
                        </span>
                      </button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}
      </div>
    </div>
  );
};

export default AgentPanel;
