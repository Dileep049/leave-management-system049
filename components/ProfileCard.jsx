import React, { useState } from 'react';
import { User, Phone, Mail, Award, Lock, CheckCircle2, ShieldAlert, KeyRound } from 'lucide-react';

export default function ProfileCard({ user = {}, onUpdateProfile, onUpdatePassword, isLoading = false }) {
  const [activeTab, setActiveTab] = useState('info'); // 'info', 'edit', 'password'
  
  // Profile edit fields
  const [profileData, setProfileData] = useState({
    name: user.name || '',
    phone: user.phone || ''
  });

  // Password fields
  const [passwordData, setPasswordData] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: ''
  });

  const [message, setMessage] = useState({ type: '', text: '' });

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    if (!profileData.name.trim() || !profileData.phone.trim()) {
      setMessage({ type: 'error', text: 'All profile fields are required' });
      return;
    }

    try {
      const success = await onUpdateProfile(profileData);
      if (success) {
        setMessage({ type: 'success', text: 'Profile updated successfully!' });
        setActiveTab('info');
      } else {
        setMessage({ type: 'error', text: 'Failed to update profile' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'An error occurred during update' });
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setMessage({ type: '', text: '' });

    const { oldPassword, newPassword, confirmPassword } = passwordData;

    if (!oldPassword || !newPassword || !confirmPassword) {
      setMessage({ type: 'error', text: 'All password fields are required' });
      return;
    }

    if (newPassword.length < 6) {
      setMessage({ type: 'error', text: 'New password must be at least 6 characters long' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Passwords do not match' });
      return;
    }

    try {
      const success = await onUpdatePassword({ oldPassword, newPassword });
      if (success) {
        setMessage({ type: 'success', text: 'Password changed successfully!' });
        setPasswordData({ oldPassword: '', newPassword: '', confirmPassword: '' });
        setActiveTab('info');
      } else {
        setMessage({ type: 'error', text: 'Incorrect old password or update failed' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'An error occurred during update' });
    }
  };

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setMessage({ type: '', text: '' });
  };

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm overflow-hidden flex flex-col md:flex-row min-h-[380px]">
      
      {/* Profile Left Sidebar Header */}
      <div className="md:w-1/3 bg-slate-50/50 dark:bg-slate-900/10 p-6 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-slate-200/70 dark:border-slate-700/50">
        <div className="w-20 h-20 bg-indigo-600/10 text-indigo-600 rounded-full flex items-center justify-center mb-4 relative ring-4 ring-indigo-50 dark:ring-indigo-900/30">
          <User className="w-10 h-10" />
        </div>
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 text-center truncate w-full">
          {user.name}
        </h3>
        <p className="text-xs font-semibold text-slate-400 capitalize tracking-wider mt-1 px-3 py-1 bg-slate-100 dark:bg-slate-700/60 rounded-full">
          {user.role}
        </p>

        {/* Tab Selection */}
        <div className="w-full mt-6 space-y-2">
          <button
            onClick={() => handleTabChange('info')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'info'
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
            }`}
          >
            Profile Information
          </button>
          <button
            onClick={() => handleTabChange('edit')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'edit'
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
            }`}
          >
            Edit Profile details
          </button>
          <button
            onClick={() => handleTabChange('password')}
            className={`w-full text-left px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === 'password'
                ? 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
            }`}
          >
            Change Password
          </button>
        </div>
      </div>

      {/* Profile Detail Panel */}
      <div className="md:w-2/3 p-8 flex flex-col justify-between">
        <div>
          {message.text && (
            <div
              className={`p-4 rounded-xl flex items-start space-x-2 text-sm font-medium mb-6 border ${
                message.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/25'
                  : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/25'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
              ) : (
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5" />
              )}
              <span>{message.text}</span>
            </div>
          )}

          {/* TAB 1: Profile Information */}
          {activeTab === 'info' && (
            <div className="space-y-6">
              <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase">
                Account Details
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex items-center space-x-3 text-sm">
                  <Mail className="w-5 h-5 text-slate-400" />
                  <div className="flex flex-col">
                    <span className="text-xs text-slate-400 font-medium">Email Address</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{user.email}</span>
                  </div>
                </div>

                {user.roll_number && (
                  <div className="flex items-center space-x-3 text-sm">
                    <Award className="w-5 h-5 text-slate-400" />
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400 font-medium">Roll Number</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{user.roll_number}</span>
                    </div>
                  </div>
                )}

                {user.department && (
                  <div className="flex items-center space-x-3 text-sm">
                    <Award className="w-5 h-5 text-slate-400" />
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400 font-medium">Department</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{user.department}</span>
                    </div>
                  </div>
                )}

                {user.phone && (
                  <div className="flex items-center space-x-3 text-sm">
                    <Phone className="w-5 h-5 text-slate-400" />
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-400 font-medium">Phone Number</span>
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{user.phone}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Edit Profile details */}
          {activeTab === 'edit' && (
            <form onSubmit={handleProfileSubmit} className="space-y-4">
              <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase mb-2">
                Edit Contact Details
              </h4>
              <div className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Full Name</label>
                  <input
                    type="text"
                    value={profileData.name}
                    onChange={(e) => setProfileData(prev => ({ ...prev, name: e.target.value }))}
                    disabled={isLoading}
                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Phone Number</label>
                  <input
                    type="text"
                    value={profileData.phone}
                    onChange={(e) => setProfileData(prev => ({ ...prev, phone: e.target.value }))}
                    disabled={isLoading}
                    className="w-full px-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isLoading}
                className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-md transition-all text-xs cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          )}

          {/* TAB 3: Change Password */}
          {activeTab === 'password' && (
            <form onSubmit={handlePasswordSubmit} className="space-y-4">
              <h4 className="text-sm font-bold text-slate-500 dark:text-slate-400 tracking-wider uppercase mb-2">
                Security Settings
              </h4>
              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Current Password</label>
                  <div className="relative">
                    <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="password"
                      value={passwordData.oldPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, oldPassword: e.target.value }))}
                      disabled={isLoading}
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm"
                      placeholder="••••••••"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="password"
                      value={passwordData.newPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, newPassword: e.target.value }))}
                      disabled={isLoading}
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm"
                      placeholder="Min. 6 characters"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-500">Confirm New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                    <input
                      type="password"
                      value={passwordData.confirmPassword}
                      onChange={(e) => setPasswordData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                      disabled={isLoading}
                      className="w-full pl-10 pr-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm"
                      placeholder="••••••••"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 px-6 rounded-xl shadow-md transition-all text-xs cursor-pointer"
              >
                Change Password
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
