'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { LoadingSpinner } from '@/components/LoadingSpinner';

export default function DashboardDispatcher() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace('/login');
      return;
    }

    const role = user.role?.toLowerCase();
    
    if (role === 'student') {
      router.replace('/student');
    } else if (role === 'faculty') {
      router.replace('/faculty');
    } else if (role === 'admin') {
      router.replace('/admin');
    } else {
      router.replace('/login');
    }
  }, [user, loading, router]);

  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-slate-50 dark:bg-slate-950 transition-colors">
      <LoadingSpinner size="lg" />
      <span className="text-xs font-semibold text-slate-400 dark:text-slate-500 mt-4 tracking-wider uppercase animate-pulse">
        Directing to dashboard...
      </span>
    </div>
  );
}
