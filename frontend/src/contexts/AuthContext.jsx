import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authApi } from '../api/authApi';
import { setAccessToken, clearAccessToken } from '../api/axiosConfig';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true); // checking session on mount

  // Try to restore session via refresh token cookie
  useEffect(() => {
    const restore = async () => {
      try {
        const { data } = await authApi.refresh();
        setAccessToken(data.data?.accessToken);
        const meRes = await authApi.getMe();
        setUser(meRes.data?.data);
      } catch {
        // No valid session — stay logged out
      } finally {
        setLoading(false);
      }
    };
    restore();
  }, []);

  // Listen for forced logout from axios interceptor
  useEffect(() => {
    const handler = () => {
      setUser(null);
      clearAccessToken();
    };
    window.addEventListener('auth:logout', handler);
    return () => window.removeEventListener('auth:logout', handler);
  }, []);

  const login = useCallback(async (credentials) => {
    const { data } = await authApi.login(credentials);
    setAccessToken(data.data?.accessToken);
    const meRes = await authApi.getMe();
    setUser(meRes.data?.data);
    return data;
  }, []);

  const register = useCallback(async (userData) => {
    const { data } = await authApi.register(userData);
    return data;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // ignore
    } finally {
      clearAccessToken();
      setUser(null);
    }
  }, []);

  const forgotPassword = useCallback(async (email) => {
    const { data } = await authApi.forgotPassword(email);
    return data;
  }, []);

  const resetPassword = useCallback(async (token, password) => {
    const { data } = await authApi.resetPassword(token, password);
    return data;
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, loading, login, register, logout, forgotPassword, resetPassword }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuthContext = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuthContext must be used within AuthProvider');
  return ctx;
};
