// context/UserContext.jsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter, useSegments } from 'expo-router';
import { authAPI } from '../lib/api-client';

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const segments = useSegments();

  const fetchUser = async () => {
    // Public pages that don't require authentication
    const isPublicPage = () => {
      const publicPages = ['', 'index', 'login', 'signup'];
      const currentRoute = segments[0] || '';
      
      if (publicPages.includes(currentRoute)) return true;
      if (currentRoute === 'menu') return true; // Customer menu route
      return false;
    };

    if (isPublicPage()) {
      setLoading(false);
      return;
    }

    try {
      const data = await authAPI.getCurrentUser();
      if (data?.success === true && data?.data) {
        // API responses use { success: true, data: { user: { ... } } }
        const payload = data.data;
        const resolvedUser = payload.user ?? payload;
        setUser(resolvedUser);
      } else if (data?.success === true) {
        // Handle responses like { success: true, user: { ... } }
        const userData = { ...data };
        delete userData.success;
        delete userData.message;
        setUser(userData.user ?? userData);
      } else if (data?.error || data?.status === 401) {
        // If authentication fails, logout and clear token
        setUser(null);
        try {
          await authAPI.logout();
        } catch (e) {
          // ignore logout error
        }
        // Redirect to login if not already on public pages
        const publicPages = ['', 'index', 'login', 'signup'];
        if (!publicPages.includes(segments[0] || '')) {
          router.replace('/login');
        }
      } else {
        setUser(null);
      }
    } catch (err) {
      console.error('Error fetching user:', err);
      setUser(null);
      try {
        await authAPI.logout();
      } catch (e) {
        // ignore logout error
      }
      const publicPages = ['', 'index', 'login', 'signup'];
      if (!publicPages.includes(segments[0] || '')) {
        router.replace('/login');
      }
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    try {
      await authAPI.logout();
    } catch (e) {
      // ignore
    }
    setUser(null);
    router.replace('/login');
  };

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <UserContext.Provider value={{ user, setUser, loading, fetchUser, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within a UserProvider');
  return ctx;
}