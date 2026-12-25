import { useCallback, useEffect, useMemo, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import { SESSION_EXPIRED_EVENT, TOKEN_KEY } from '../api/http';
import { AuthContext } from './AuthContext';

const NAME_KEY = 'fullName';

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(NAME_KEY);
}

function readSession() {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;

  try {
    const claims = jwtDecode(token);
    if (claims.exp * 1000 > Date.now()) {
      // The token keeps the name it was issued with, so a later rename is stored beside it.
      return { ...claims, fullName: localStorage.getItem(NAME_KEY) || claims.fullName };
    }
  } catch {
    // An unreadable token is handled like an expired one.
  }
  clearSession();
  return null;
}

export default function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession);
  const [signedOut, setSignedOut] = useState(false);

  useEffect(() => {
    const handleExpired = () => {
      clearSession();
      setUser(null);
    };
    // Fires when another tab logs in or out.
    const handleStorage = (event) => {
      if (event.key === TOKEN_KEY || event.key === null) setUser(readSession());
    };

    window.addEventListener(SESSION_EXPIRED_EVENT, handleExpired);
    window.addEventListener('storage', handleStorage);
    return () => {
      window.removeEventListener(SESSION_EXPIRED_EVENT, handleExpired);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const login = useCallback((token) => {
    clearSession();
    localStorage.setItem(TOKEN_KEY, token);
    setSignedOut(false);
    setUser(readSession());
  }, []);

  const logout = useCallback(() => {
    clearSession();
    setSignedOut(true);
    setUser(null);
  }, []);

  const updateUser = useCallback(({ fullName }) => {
    localStorage.setItem(NAME_KEY, fullName);
    setUser((current) => current && { ...current, fullName });
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      updateUser,
      signedOut,
      isAuthenticated: Boolean(user),
      isStudent: user?.role === 'student',
      isTeacher: user?.role === 'teacher',
      isAdmin: user?.role === 'admin',
    }),
    [user, login, logout, updateUser, signedOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
