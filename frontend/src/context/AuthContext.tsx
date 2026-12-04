import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from '../types';
import { api } from '../services/api';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  login: (email: string, password?: string, role?: 'HR' | 'EMPLOYEE') => Promise<UserProfile>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    // Check stored user session
    const savedToken = localStorage.getItem('smartverify_token');
    const savedUserJson = localStorage.getItem('smartverify_user');

    if (savedToken && savedUserJson) {
      try {
        setUser(JSON.parse(savedUserJson));
      } catch {
        localStorage.removeItem('smartverify_user');
        localStorage.removeItem('smartverify_token');
        setUser(null);
      }
    } else {
      setUser(null);
    }
    setLoading(false);
  }, []);

  const login = async (
    email: string,
    password?: string,
    role: 'HR' | 'EMPLOYEE' = 'EMPLOYEE'
  ): Promise<UserProfile> => {
    setLoading(true);
    try {
      const { token, user: loggedInUser } = await api.login(email, password, role);
      localStorage.setItem('smartverify_token', token);
      localStorage.setItem('smartverify_user', JSON.stringify(loggedInUser));
      setUser(loggedInUser);
      return loggedInUser;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('smartverify_token');
    localStorage.removeItem('smartverify_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
