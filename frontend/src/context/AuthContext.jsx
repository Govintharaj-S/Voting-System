import { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const stored = localStorage.getItem('user');
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('token'));

  const login = (authResponse) => {
    setToken(authResponse.token);
    setUser({
      id: authResponse.id,
      email: authResponse.email,
      name: authResponse.name,
      role: authResponse.role,
      emailVerified: authResponse.emailVerified,
      mobileVerified: authResponse.mobileVerified,
      approved: authResponse.approved,
    });
    localStorage.setItem('token', authResponse.token);
    localStorage.setItem('user', JSON.stringify({
      id: authResponse.id,
      email: authResponse.email,
      name: authResponse.name,
      role: authResponse.role,
      emailVerified: authResponse.emailVerified,
      mobileVerified: authResponse.mobileVerified,
      approved: authResponse.approved,
    }));
  };

  const logout = () => {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  };

  const updateUser = (updates) => {
    const next = { ...user, ...updates };
    setUser(next);
    localStorage.setItem('user', JSON.stringify(next));
  };

  const value = { user, token, login, logout, updateUser, isAuthenticated: !!token };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
