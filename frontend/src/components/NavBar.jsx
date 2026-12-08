import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Package,
  PlusCircle,
  ClipboardList,
  ShieldCheck,
  LogOut,
  LogIn,
  Menu,
  X,
  User,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const NavBar = () => {
  const { customer, token, role, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isAuthenticated = Boolean(token);
  const canAccessAgentPanel = role === 'agent';

  const handleLogout = () => {
    logout();
    setMobileMenuOpen(false);
    toast.info('You have been logged out securely.');
    navigate('/');
  };

  const closeMenu = () => setMobileMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar__inner">
        <Link
          to={isAuthenticated ? '/my-parcels' : '/'}
          className="navbar__brand"
          onClick={closeMenu}
        >
          <span className="navbar__logo-mark" aria-hidden="true">
            <Package size={20} strokeWidth={2.4} />
          </span>
          <span className="navbar__brand-text">
            Swift<span>Parcel</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <nav className="navbar__links" aria-label="Main navigation">
          {!isAuthenticated ? (
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `navbar__link ${isActive ? 'navbar__link--active' : ''}`
              }
            >
              <LogIn size={16} />
              <span>Login</span>
            </NavLink>
          ) : (
            <>
              <NavLink
                to="/book"
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                <PlusCircle size={16} />
                <span>Book Parcel</span>
              </NavLink>

              <NavLink
                to="/my-parcels"
                className={({ isActive }) =>
                  `navbar__link ${isActive ? 'navbar__link--active' : ''}`
                }
              >
                <ClipboardList size={16} />
                <span>My Parcels</span>
              </NavLink>

              {canAccessAgentPanel && (
                <NavLink
                  to="/agent"
                  className={({ isActive }) =>
                    `navbar__link navbar__link--agent ${isActive ? 'navbar__link--active' : ''}`
                  }
                >
                  <ShieldCheck size={16} />
                  <span>Agent Panel</span>
                </NavLink>
              )}
            </>
          )}
        </nav>

        {/* Desktop user actions */}
        <div className="navbar__actions">
          {isAuthenticated && customer && (
            <>
              <div className="navbar__user">
                <span className="navbar__avatar" aria-hidden="true">
                  <User size={15} />
                </span>
                <div className="navbar__user-meta">
                  <span className="navbar__user-name">{customer.name}</span>
                  <span className={`navbar__role-chip navbar__role-chip--${role}`}>
                    {role}
                  </span>
                </div>
              </div>
              <button
                type="button"
                className="btn btn--ghost-light btn--sm"
                onClick={handleLogout}
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </>
          )}
        </div>

        {/* Mobile menu trigger */}
        <button
          type="button"
          className="navbar__menu-btn"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
        >
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="navbar__drawer">
          <div className="container navbar__drawer-inner">
            {isAuthenticated && customer && (
              <div className="navbar__drawer-user">
                <div className="navbar__avatar">
                  <User size={16} />
                </div>
                <div>
                  <div className="navbar__user-name">{customer.name}</div>
                  <div className="navbar__drawer-email">{customer.email}</div>
                </div>
                <span className={`navbar__role-chip navbar__role-chip--${role}`}>{role}</span>
              </div>
            )}

            <nav className="navbar__drawer-links" aria-label="Mobile navigation">
              {!isAuthenticated ? (
                <NavLink
                  to="/"
                  end
                  onClick={closeMenu}
                  className={({ isActive }) =>
                    `navbar__drawer-link ${isActive ? 'navbar__drawer-link--active' : ''}`
                  }
                >
                  <LogIn size={17} />
                  <span>Home / Login</span>
                </NavLink>
              ) : (
                <>
                  <NavLink
                    to="/book"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `navbar__drawer-link ${isActive ? 'navbar__drawer-link--active' : ''}`
                    }
                  >
                    <PlusCircle size={17} />
                    <span>Book Parcel</span>
                  </NavLink>

                  <NavLink
                    to="/my-parcels"
                    onClick={closeMenu}
                    className={({ isActive }) =>
                      `navbar__drawer-link ${isActive ? 'navbar__drawer-link--active' : ''}`
                    }
                  >
                    <ClipboardList size={17} />
                    <span>My Parcels</span>
                  </NavLink>

                  {canAccessAgentPanel && (
                    <NavLink
                      to="/agent"
                      onClick={closeMenu}
                      className={({ isActive }) =>
                        `navbar__drawer-link ${isActive ? 'navbar__drawer-link--active' : ''}`
                      }
                    >
                      <ShieldCheck size={17} />
                      <span>Agent Panel</span>
                    </NavLink>
                  )}

                  <button
                    type="button"
                    className="navbar__drawer-logout"
                    onClick={handleLogout}
                  >
                    <LogOut size={17} />
                    <span>Logout</span>
                  </button>
                </>
              )}
            </nav>
          </div>
        </div>
      )}
    </header>
  );
};

export default NavBar;
