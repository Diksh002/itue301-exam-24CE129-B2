import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { registerUnauthorizedHandler } from '../services/api';

const TOKEN_STORAGE_KEY = 'swiftparcel_token';
const CUSTOMER_STORAGE_KEY = 'swiftparcel_customer';

export const AuthContext = createContext(null);

const readStoredAuth = () => {
  try {
    const token = localStorage.getItem(TOKEN_STORAGE_KEY);
    const rawCustomer = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    if (!token || !rawCustomer) {
      return { customer: null, token: null, role: null };
    }
    const customer = JSON.parse(rawCustomer);
    return {
      customer,
      token,
      role: customer?.role || null,
    };
  } catch {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    return { customer: null, token: null, role: null };
  }
};

export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState(readStoredAuth);
  const navigate = useNavigate();

  const login = useCallback(({ customer, token }) => {
    const role = customer?.role || null;
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer));
    setAuthState({ customer, token, role });
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    setAuthState({ customer: null, token: null, role: null });
  }, []);

  useEffect(() => {
    registerUnauthorizedHandler(() => {
      setAuthState({ customer: null, token: null, role: null });
      navigate('/', { replace: true });
    });
  }, [navigate]);

  const value = {
    customer: authState.customer,
    token: authState.token,
    role: authState.role,
    isAuthenticated: Boolean(authState.token),
    login,
    logout,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
};
