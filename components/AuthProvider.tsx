'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { apiClient } from './apiClient';

interface User {
  id: string;
  email: string;
  name: string;
  emailVerified: boolean;
  onboardingCompleted: boolean;
  organizations?: any[];
}

interface AuthContextType {
  user: User | null;
  business: any | null;
  session: any | null;
  loading: boolean;
  login: (token: string, userData: User) => void;
  logout: () => Promise<void>;
  refreshSession: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const PUBLIC_PATHS = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/verify-email',
];

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [business, setBusiness] = useState<any | null>(null);
  const [session, setSession] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  const loadLocalSession = () => {
    if (typeof window !== 'undefined') {
      const storedUser = localStorage.getItem('user');
      const token = localStorage.getItem('accessToken');
      if (storedUser && token) {
        try {
          setUser(JSON.parse(storedUser));
        } catch (e) {
          console.warn('Failed to parse cached user data.');
        }
      }
    }
  };

  const refreshSession = async () => {
    try {
      const meRes = await apiClient.get('/auth/me');
      if (meRes.success && meRes.data?.user) {
        const u = meRes.data.user;
        setUser(u);
        if (typeof window !== 'undefined') {
          localStorage.setItem('user', JSON.stringify(u));
        }

        // Fetch current business context
        const bizRes = await apiClient.get('/business');
        if (bizRes.success && Array.isArray(bizRes.data) && bizRes.data.length > 0) {
          setBusiness(bizRes.data[0]);
        } else {
          // Fallback business check
          const singleBizRes = await apiClient.get('/business/current');
          if (singleBizRes.success && singleBizRes.data) {
            setBusiness(singleBizRes.data);
          }
        }

        // Fetch active discovery session context
        const sessRes = await apiClient.get('/discovery/chat/session');
        if (sessRes.success && sessRes.data?.session) {
          setSession(sessRes.data.session);
        }
      } else {
        // Not authenticated
        setUser(null);
        setBusiness(null);
        setSession(null);
      }
    } catch (err) {
      console.error('Failed to sync authentication session with backend:', err);
    }
  };

  const login = (token: string, userData: User) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('accessToken', token);
      localStorage.setItem('user', JSON.stringify(userData));
    }
    setUser(userData);
    refreshSession().then(() => {
      // Direct redirect based on user flags
      if (!userData.onboardingCompleted) {
        router.push('/onboarding');
      } else {
        router.push('/dashboard');
      }
    });
  };

  const logout = async () => {
    setLoading(true);
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      console.warn('Failed to notify backend of logout action.');
    } finally {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('user');
      }
      setUser(null);
      setBusiness(null);
      setSession(null);
      setLoading(false);
      router.push('/login');
    }
  };

  // 1. Initial mounting and session hydration check
  useEffect(() => {
    loadLocalSession();
    refreshSession().finally(() => {
      setLoading(false);
    });
  }, []);

  // 2. Perform route guarding checks when pathname or auth details change
  useEffect(() => {
    if (loading) return;

    const isPublic = PUBLIC_PATHS.includes(pathname || '/');

    if (!user) {
      if (!isPublic) {
        router.push('/login');
      }
    } else {
      // Authenticated user checks
      if (!user.onboardingCompleted) {
        if (!pathname.startsWith('/onboarding') && pathname !== '/dashboard') {
          router.push('/onboarding');
        }
      } else {
        if (isPublic && pathname !== '/') {
          router.push('/dashboard');
        }
      }
    }
  }, [user, pathname, loading]);

  return (
    <AuthContext.Provider
      value={{
        user,
        business,
        session,
        loading,
        login,
        logout,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
