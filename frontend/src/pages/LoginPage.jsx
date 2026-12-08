import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  Mail,
  Lock,
  User,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  PackageCheck,
  Shield,
  Clock,
  Truck,
  Loader2,
  AlertCircle,
} from 'lucide-react';
import { authApi, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const LoginPage = () => {
  const { token, role, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Redirect already-authenticated users immediately
  if (token) {
    return <Navigate to={role === 'agent' ? '/agent' : '/my-parcels'} replace />;
  }

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
  };

  const validateForm = () => {
    if (mode === 'register' && name.trim().length < 2) {
      return 'Please enter your full name (at least 2 characters).';
    }
    if (!email.trim() || !/^\S+@\S+\.\S+$/.test(email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!password || password.length < 6) {
      return 'Password must be at least 6 characters long.';
    }
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setSubmitting(true);
    try {
      const response =
        mode === 'login'
          ? await authApi.login({ email: email.trim(), password })
          : await authApi.register({
              name: name.trim(),
              email: email.trim(),
              password,
              phone: phone.trim(),
            });

      const { token: jwtToken, customer } = response.data;
      login({ customer, token: jwtToken });

      toast.success(
        mode === 'login'
          ? `Welcome back, ${customer.name}!`
          : `Account created! Welcome to SwiftParcel, ${customer.name}.`
      );

      navigate(customer.role === 'agent' ? '/agent' : '/my-parcels');
    } catch (err) {
      const message = extractErrorMessage(
        err,
        mode === 'login' ? 'Invalid email or password.' : 'Registration failed.'
      );
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoAccount = (demoEmail, demoPassword) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="auth-page">
      <div className="container auth-grid">
        {/* Left commercial showcase panel */}
        <section className="auth-hero" aria-label="SwiftParcel Overview">
          <div className="auth-hero__badge">
            <Truck size={15} />
            <span>Pan-India Express &amp; Standard Logistics Network</span>
          </div>

          <h1 className="auth-hero__title">
            Ship Smarter. Track Every Mile with <span>SwiftParcel</span>.
          </h1>

          <p className="auth-hero__subtitle">
            Enterprise-grade courier booking, live hub routing, transparent per-kilogram pricing,
            and real-time dispatch tracking built for businesses and everyday shippers.
          </p>

          <div className="auth-hero__features">
            <div className="auth-feature">
              <div className="auth-feature__icon">
                <PackageCheck size={20} />
              </div>
              <div>
                <h3>Instant Booking &amp; Tracking IDs</h3>
                <p>Automated server-verified pricing and instant SMS dispatch notifications.</p>
              </div>
            </div>

            <div className="auth-feature">
              <div className="auth-feature__icon">
                <Clock size={20} />
              </div>
              <div>
                <h3>Standard &amp; 1.5x Express Tiers</h3>
                <p>Predictable ₹50 base fare + ₹20/kg with priority Express delivery options.</p>
              </div>
            </div>

            <div className="auth-feature">
              <div className="auth-feature__icon">
                <Shield size={20} />
              </div>
              <div>
                <h3>Role-Protected Hub Operations</h3>
                <p>Dedicated Agent Dispatch Console with verified forward-only parcel transitions.</p>
              </div>
            </div>
          </div>

          <div className="auth-hero__stats">
            <div className="stat-pill">
              <strong>4+ Hubs</strong>
              <span>Regional Gateways</span>
            </div>
            <div className="stat-pill">
              <strong>99.4%</strong>
              <span>On-Time SLA</span>
            </div>
            <div className="stat-pill">
              <strong>30 kg</strong>
              <span>Max Parcel Load</span>
            </div>
          </div>
        </section>

        {/* Right authentication card */}
        <section className="auth-card-wrapper">
          <div className="auth-card">
            <div className="auth-tabs" role="tablist" aria-label="Authentication mode">
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'login'}
                className={`auth-tab ${mode === 'login' ? 'auth-tab--active' : ''}`}
                onClick={() => switchMode('login')}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'register'}
                className={`auth-tab ${mode === 'register' ? 'auth-tab--active' : ''}`}
                onClick={() => switchMode('register')}
              >
                Create Account
              </button>
            </div>

            <div className="auth-card__header">
              <h2>{mode === 'login' ? 'Sign in to your account' : 'Create a customer account'}</h2>
              <p>
                {mode === 'login'
                  ? 'Access your courier bookings, track shipments, or open the Agent Console.'
                  : 'Register in seconds to book parcels and manage deliveries across hubs.'}
              </p>
            </div>

            {error && (
              <div className="alert alert--error" role="alert">
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <form className="form" onSubmit={handleSubmit} noValidate>
              {mode === 'register' && (
                <div className="form-group">
                  <label htmlFor="auth-name" className="form-label">
                    Full Name
                  </label>
                  <div className="input-wrapper">
                    <User size={17} className="input-icon" />
                    <input
                      id="auth-name"
                      type="text"
                      className="form-input form-input--with-icon"
                      placeholder="e.g. Aarav Sharma"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      autoComplete="name"
                      required
                    />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="auth-email" className="form-label">
                  Email Address
                </label>
                <div className="input-wrapper">
                  <Mail size={17} className="input-icon" />
                  <input
                    id="auth-email"
                    type="email"
                    className="form-input form-input--with-icon"
                    placeholder="you@company.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              {mode === 'register' && (
                <div className="form-group">
                  <label htmlFor="auth-phone" className="form-label">
                    Phone Number <span className="form-optional">(Optional)</span>
                  </label>
                  <div className="input-wrapper">
                    <Phone size={17} className="input-icon" />
                    <input
                      id="auth-phone"
                      type="tel"
                      className="form-input form-input--with-icon"
                      placeholder="+91 98765 43210"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      autoComplete="tel"
                    />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label htmlFor="auth-password" className="form-label">
                  Password
                </label>
                <div className="input-wrapper">
                  <Lock size={17} className="input-icon" />
                  <input
                    id="auth-password"
                    type={showPassword ? 'text' : 'password'}
                    className="form-input form-input--with-icon form-input--with-action"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    required
                  />
                  <button
                    type="button"
                    className="input-action-btn"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="btn btn--primary btn--full btn--lg"
                disabled={submitting}
              >
                {submitting ? (
                  <>
                    <Loader2 size={18} className="spin" />
                    <span>{mode === 'login' ? 'Signing in...' : 'Creating account...'}</span>
                  </>
                ) : (
                  <>
                    <span>{mode === 'login' ? 'Sign In' : 'Create Customer Account'}</span>
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            {mode === 'login' && (
              <div className="demo-box">
                <p className="demo-box__title">Quick Demo Access (Seeded Accounts)</p>
                <div className="demo-box__actions">
                  <button
                    type="button"
                    className="demo-pill"
                    onClick={() => fillDemoAccount('customer@swiftparcel.com', 'Customer@123')}
                  >
                    Customer Demo
                  </button>
                  <button
                    type="button"
                    className="demo-pill demo-pill--accent"
                    onClick={() => fillDemoAccount('agent@swiftparcel.com', 'Agent@123')}
                  >
                    Agent Demo
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginPage;
