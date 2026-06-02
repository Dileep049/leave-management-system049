'use client';

import React, { useState } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import ProfileCard from '@/components/ProfileCard';
import { useAuth } from '@/context/AuthContext';
import { UserCog } from 'lucide-react';

export default function ProfilePage() {
  const { user, updateProfile, updatePassword } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleUpdateProfile = async (profileData) => {
    setLoading(true);
    const success = await updateProfile(profileData);
    setLoading(false);
    return success;
  };

  const handleUpdatePassword = async (passwordData) => {
    setLoading(true);
    const success = await updatePassword(passwordData);
    setLoading(false);
    return success;
  };

  return (
    <DashboardLayout breadcrumbs={[{ label: 'My Profile' }]}>
      <div className="space-y-6 max-w-4xl mx-auto animate-fade-in">
        
        {/* Header Summary */}
        <div className="flex items-center space-x-3 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-6 rounded-2xl shadow-sm">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 rounded-xl">
            <UserCog className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-850 dark:text-slate-100">
              Account Management
            </h1>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold leading-relaxed mt-0.5">
              Customize your profile details, configure phone numbers, and change your account passwords.
            </p>
          </div>
        </div>

        {/* Profile Card component */}
        <ProfileCard
          user={user}
          onUpdateProfile={handleUpdateProfile}
          onUpdatePassword={handleUpdatePassword}
          isLoading={loading}
        />

      </div>
    </DashboardLayout>
  );
}
