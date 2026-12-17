import { useCallback, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { setOnSessionExpired } from '../services/api';
import { AuthContext } from './authContextInstance';

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const restoreSession = useCallback(async () => {
    try {
      const response = await authService.getCurrentUser();
      setUser(response?.data || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    setOnSessionExpired(() => {
      setUser(null);
    });

    authService
      .getCurrentUser()
      .then((response) => {
        if (active) setUser(response?.data || null);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
      setOnSessionExpired(null);
    };
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await authService.login(credentials);
    const loggedInUser = response?.data?.user || null;
    setUser(loggedInUser);
    return loggedInUser;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await authService.register(payload);
    return response?.data || null;
  }, []);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (payload) => {
    const response = await authService.updateProfile(payload);
    const updated = response?.data || null;
    if (updated) {
      setUser(updated);
    }
    return updated;
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      role: user?.role ? String(user.role).toLowerCase() : null,
      login,
      register,
      logout,
      restoreSession,
      updateProfile,
    }),
    [user, loading, login, register, logout, restoreSession, updateProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
