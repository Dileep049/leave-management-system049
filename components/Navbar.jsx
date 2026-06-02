import React, { useState } from 'react';
import Link from 'next/link';
import { Sun, Moon, Menu, LogOut, User, LayoutDashboard, ChevronRight, GraduationCap } from 'lucide-react';

export default function Navbar({
  user = null,
  theme = 'light',
  onToggleTheme,
  onLogout,
  breadcrumbs = [],
  onToggleSidebar,
  isDashboard = false
}) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  // Render Dashboard Top Sticky Header
  if (isDashboard && user) {
    return (
      <header className="sticky top-0 z-30 flex items-center justify-between w-full h-16 px-6 border-b border-slate-200/80 dark:border-slate-700/60 bg-white/85 dark:bg-slate-800/85 backdrop-blur-md transition-all">
        {/* Left Side: Mobile Menu Trigger + Breadcrumbs */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleSidebar}
            className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 lg:hidden cursor-pointer"
            aria-label="Toggle Sidebar"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          {/* Breadcrumb Navigation */}
          <nav className="hidden sm:flex items-center space-x-1.5 text-xs font-semibold text-slate-400">
            <Link
              href={`/${user.role}`}
              className="hover:text-indigo-600 dark:hover:text-indigo-400 flex items-center"
            >
              <LayoutDashboard className="w-3.5 h-3.5 mr-1" />
              Portal
            </Link>
            {breadcrumbs.map((crumb, idx) => (
              <React.Fragment key={idx}>
                <ChevronRight className="w-3 h-3 text-slate-300 dark:text-slate-600" />
                <span
                  className={
                    idx === breadcrumbs.length - 1
                      ? 'text-slate-800 dark:text-slate-200 font-bold'
                      : 'hover:text-indigo-600 dark:hover:text-indigo-400 font-bold'
                  }
                >
                  {crumb.href && idx < breadcrumbs.length - 1 ? (
                    <Link href={crumb.href}>{crumb.label}</Link>
                  ) : (
                    crumb.label
                  )}
                </span>
              </React.Fragment>
            ))}
          </nav>
        </div>

        {/* Right Side: Theme Toggle & Profile Dropdown */}
        <div className="flex items-center space-x-4">
          {/* Dark Mode Switcher */}
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700/60 transition-all cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </button>

          {/* Profile Dropdown */}
          <div className="relative">
            <button
              onClick={() => setDropdownOpen(!dropdownOpen)}
              className="flex items-center space-x-2 text-left focus:outline-none cursor-pointer"
            >
              <div className="w-9 h-9 rounded-xl bg-indigo-600/10 text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-400 flex items-center justify-center font-bold">
                {user.name ? user.name.charAt(0) : 'U'}
              </div>
              <div className="hidden md:flex flex-col">
                <span className="text-xs font-bold text-slate-800 dark:text-slate-200 leading-tight">
                  {user.name}
                </span>
                <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">
                  {user.role}
                </span>
              </div>
            </button>

            {dropdownOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setDropdownOpen(false)} />
                <div className="absolute right-0 mt-3 w-48 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-lg z-20 py-1.5 overflow-hidden animate-fade-in">
                  <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-700/60 md:hidden">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                      {user.name}
                    </p>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                      {user.role}
                    </p>
                  </div>
                  
                  <Link
                    href="/profile"
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700/60 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                  >
                    <User className="w-4 h-4 mr-2.5" />
                    My Profile
                  </Link>

                  <button
                    onClick={() => {
                      setDropdownOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center px-4 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-500/10 hover:text-rose-700 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 mr-2.5" />
                    Sign Out
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>
    );
  }

  // Render Landing Page Navbar
  return (
    <nav className="w-full bg-white/70 dark:bg-slate-900/70 backdrop-blur-md border-b border-slate-200/50 dark:border-slate-800/50 sticky top-0 z-40 transition-all">
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        
        {/* Branding Logo */}
        <Link href="/" className="flex items-center space-x-2.5">
          <div className="w-9 h-9 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-md shadow-indigo-500/20">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-base tracking-tight bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
            EduLeave
          </span>
        </Link>

        {/* Menu Links (Landing) */}
        <div className="hidden md:flex items-center space-x-8 text-sm font-semibold text-slate-600 dark:text-slate-300">
          <Link href="#features" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Features
          </Link>
          <Link href="#statistics" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Impact
          </Link>
          <Link href="#about" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            About
          </Link>
          <Link href="#contact" className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors">
            Contact
          </Link>
        </div>

        {/* Action Button & Theme Toggle */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onToggleTheme}
            className="p-2.5 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all cursor-pointer"
            aria-label="Toggle Theme"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-500" />}
          </button>
          
          <Link
            href="/login"
            className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2 px-5 rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all text-xs flex items-center"
          >
            Sign In
          </Link>
        </div>
      </div>
    </nav>
  );
}
