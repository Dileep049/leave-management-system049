'use client';

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import Footer from './Footer';
import { LoadingSpinner } from './LoadingSpinner';

export default function DashboardLayout({ children, breadcrumbs = [] }) {
  const { user, loading, theme, toggleTheme, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Avoid hydration flashes by checking mount state
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted || loading) {
    return (
      <div className="fixed inset-0 flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-900 transition-colors">
        <LoadingSpinner size="lg" />
        <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-4 tracking-wider uppercase animate-pulse">
          Loading Dashboard...
        </span>
      </div>
    );
  }

  // If no user is logged in, return null (middleware will handle page redirect)
  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300">
      
      {/* Sidebar Panel Navigation */}
      <Sidebar
        user={user}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main Panel Content Area */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        
        {/* Sticky Header Topbar */}
        <Navbar
          user={user}
          theme={theme}
          onToggleTheme={toggleTheme}
          onLogout={logout}
          breadcrumbs={breadcrumbs}
          onToggleSidebar={() => setSidebarOpen(true)}
          isDashboard={true}
        />

        {/* Dynamic Nested View */}
        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto animate-fade-in">
          {children}
        </main>

        {/* Clean Footer Panel */}
        <Footer isDashboard={true} />
      </div>
    </div>
  );
}
