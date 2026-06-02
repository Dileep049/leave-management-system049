import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  PlusSquare,
  History,
  FileBarChart2,
  User,
  LogOut,
  GraduationCap,
  X
} from 'lucide-react';

export default function Sidebar({ user = {}, isOpen = false, onClose }) {
  const pathname = usePathname();

  if (!user || !user.role) return null;

  const role = user.role.toLowerCase();

  // Define sidebar navigation link mapping by Role
  const navLinks = {
    student: [
      { href: '/student', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/apply-leave', label: 'Apply Leave', icon: PlusSquare },
      { href: '/leave-history', label: 'Leave History', icon: History },
      { href: '/profile', label: 'My Profile', icon: User }
    ],
    faculty: [
      { href: '/faculty', label: 'Approvals Deck', icon: LayoutDashboard },
      { href: '/leave-history', label: 'Leave History', icon: History },
      { href: '/reports', label: 'Department Analytics', icon: FileBarChart2 },
      { href: '/profile', label: 'My Profile', icon: User }
    ],
    admin: [
      { href: '/admin', label: 'Control Panel', icon: LayoutDashboard },
      { href: '/reports', label: 'Analytics Reports', icon: FileBarChart2 },
      { href: '/profile', label: 'My Profile', icon: User }
    ]
  };

  const currentLinks = navLinks[role] || [];

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      window.location.href = '/login';
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-slate-900 text-white select-none">
      {/* Brand Header */}
      <div className="h-16 flex items-center justify-between px-6 border-b border-slate-800 shrink-0">
        <Link href={`/${role}`} className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white">
            <GraduationCap className="w-5 h-5" />
          </div>
          <span className="font-extrabold text-base tracking-tight text-white">
            EduLeave
          </span>
        </Link>
        
        {/* Close Button on Mobile Drawer */}
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-800 lg:hidden cursor-pointer"
          aria-label="Close Sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* User Quick Info */}
      <div className="px-6 py-5 border-b border-slate-800 bg-slate-950/20">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-indigo-400 font-bold border border-slate-700">
            {user.name ? user.name.charAt(0) : 'U'}
          </div>
          <div className="flex flex-col overflow-hidden">
            <span className="text-xs font-bold truncate text-slate-200">{user.name}</span>
            <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-0.5">
              {role} portal
            </span>
          </div>
        </div>
      </div>

      {/* Links Nav */}
      <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
        {currentLinks.map((link) => {
          const Icon = link.icon;
          const isActive = pathname === link.href;

          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onClose}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/10'
                  : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Footer Actions */}
      <div className="p-4 border-t border-slate-800">
        <button
          onClick={handleLogout}
          className="w-full flex items-center space-x-3 px-4 py-3 text-xs font-bold text-rose-400 hover:bg-rose-950/20 hover:text-rose-300 rounded-xl transition-all cursor-pointer"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* 1. Desktop Fixed Sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 z-20 w-64 border-r border-slate-800 bg-slate-900 shadow-xl shrink-0">
        <SidebarContent />
      </aside>

      {/* 2. Mobile Slide-in Drawer */}
      <div className={`lg:hidden fixed inset-0 z-40 transition-opacity duration-300 ${
        isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}>
        {/* Mobile Backdrop Overlay */}
        <div
          className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm"
          onClick={onClose}
        />
        {/* Drawer Panel */}
        <div className={`absolute top-0 bottom-0 left-0 w-64 bg-slate-900 shadow-2xl transition-transform duration-300 transform ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}>
          <SidebarContent />
        </div>
      </div>
    </>
  );
}
