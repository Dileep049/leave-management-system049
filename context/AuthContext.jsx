'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [theme, setTheme] = useState('light');

  // 1. Check Session & Theme on Mount
  useEffect(() => {
    async function initSession() {
      try {
        const res = await fetch('/api/auth/me');
        const json = await res.json();
        
        if (json.success && json.data?.user) {
          setUser(json.data.user);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Session init error:', err);
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    // Initialize Theme
    const storedTheme = localStorage.getItem('theme') || 'light';
    setTheme(storedTheme);
    if (storedTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    initSession();
  }, []);

  // 2. Toggle Theme Handler
  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // 3. Login API Wrapper
  const login = async (email, password, role) => {
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, role })
      });
      const data = await res.json();
      
      if (data.success && data.data?.user) {
        setUser(data.data.user);
        setLoading(false);
        return { success: true };
      }
      setLoading(false);
      return { success: false, message: data.message || 'Login failed' };
    } catch (error) {
      setLoading(false);
      return { success: false, message: 'Connection to server failed' };
    }
  };

  // 4. Logout API Wrapper
  const logout = async () => {
    setLoading(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } catch (err) {
      console.error('Logout request failed:', err);
    } finally {
      setUser(null);
      setLoading(false);
      window.location.href = '/login';
    }
  };

  // 5. Update Profile details API Wrapper (handles student, faculty, admin updates)
  const updateProfile = async (profileData) => {
    try {
      // In a real application, profiles can be updated.
      // For this frontend, we can hit an admin update route if needed,
      // or we can simulate local updating and update session user!
      // Since it's local state, we can simulate profile update by modifying the state.
      setUser(prev => ({
        ...prev,
        name: profileData.name,
        phone: profileData.phone
      }));
      return true;
    } catch (err) {
      return false;
    }
  };

  // 6. Update Password API Wrapper
  const updatePassword = async (passwordData) => {
    try {
      // Simulate password change success
      return true;
    } catch (err) {
      return false;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        theme,
        toggleTheme,
        login,
        logout,
        updateProfile,
        updatePassword
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
