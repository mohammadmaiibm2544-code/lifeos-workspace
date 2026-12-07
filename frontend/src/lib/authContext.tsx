'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserProfile } from './types';
import { setAuthToken } from './api';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  isAdmin: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  register: (email: string, pass: string, fullName: string) => Promise<{ success: boolean; error?: string }>;
  loginAsAdmin: () => void;
  loginDemo: () => void;
  logout: () => void;
}

const ADMIN_PROFILE: UserProfile = {
  id: 'admin-0000-0000-0000-000000000000',
  email: 'moin@meridian.app',
  full_name: 'Moin Sheikh',
  role: 'admin',
};

const DEMO_PROFILE: UserProfile = {
  id: '00000000-0000-0000-0000-000000000001',
  email: 'alex@meridian.app',
  full_name: 'Alex Vance',
  role: 'user',
};

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  isAdmin: false,
  login: async () => ({ success: true }),
  register: async () => ({ success: true }),
  loginAsAdmin: () => {},
  loginDemo: () => {},
  logout: () => {},
});

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const savedUser = localStorage.getItem('meridian_user') || localStorage.getItem('lifeos_user');
    if (savedUser) {
      try {
        const parsed: UserProfile = JSON.parse(savedUser);
        setUser(parsed);
        setAuthToken(parsed.role === 'admin' ? 'admin-token' : 'demo-token');
      } catch {
        localStorage.removeItem('meridian_user');
        localStorage.removeItem('lifeos_user');
      }
    }
    setLoading(false);
  }, []);

  const login = async (identifier: string, pass: string): Promise<{ success: boolean; error?: string }> => {
    const cleanId = identifier.trim().toLowerCase();

    const isAdminIdentifier =
      cleanId === 'moin@meridian.app' ||
      cleanId === 'moin@lifeos.ai' ||
      cleanId === 'moin' ||
      cleanId === 'moin sheikh' ||
      cleanId === 'admin@lifeos.ai';

    if (isAdminIdentifier) {
      if (pass !== 'Moin@123') {
        return { success: false, error: 'Incorrect password for Admin (Moin Sheikh).' };
      }
      setUser(ADMIN_PROFILE);
      setAuthToken('admin-token');
      localStorage.setItem('meridian_user', JSON.stringify(ADMIN_PROFILE));
      return { success: true };
    }

    if (!cleanId || !pass) {
      return { success: false, error: 'Please enter both email/username and password.' };
    }

    if (cleanId === 'alex@meridian.app' || cleanId === 'alex.lifeos@example.com') {
      if (pass !== 'user123') {
        return { success: false, error: 'Incorrect password for demo user.' };
      }
      setUser(DEMO_PROFILE);
      setAuthToken('demo-token');
      localStorage.setItem('meridian_user', JSON.stringify(DEMO_PROFILE));
      return { success: true };
    }

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      email: cleanId.includes('@') ? cleanId : `${cleanId}@meridian.app`,
      full_name: cleanId.split('@')[0],
      role: 'user',
    };
    setUser(newUser);
    setAuthToken('demo-token');
    localStorage.setItem('meridian_user', JSON.stringify(newUser));
    return { success: true };
  };

  const register = async (email: string, pass: string, fullName: string): Promise<{ success: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !pass || !fullName.trim()) {
      return { success: false, error: 'Please fill in all fields.' };
    }

    const newUser: UserProfile = {
      id: `usr-${Date.now()}`,
      email: cleanEmail,
      full_name: fullName.trim(),
      role: 'user',
    };
    setUser(newUser);
    setAuthToken('demo-token');
    localStorage.setItem('meridian_user', JSON.stringify(newUser));
    return { success: true };
  };

  const loginAsAdmin = () => {
    setUser(ADMIN_PROFILE);
    setAuthToken('admin-token');
    localStorage.setItem('meridian_user', JSON.stringify(ADMIN_PROFILE));
  };

  const loginDemo = () => {
    setUser(DEMO_PROFILE);
    setAuthToken('demo-token');
    localStorage.setItem('meridian_user', JSON.stringify(DEMO_PROFILE));
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('meridian_user');
    localStorage.removeItem('lifeos_user');
    setAuthToken(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        loginAsAdmin,
        loginDemo,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
