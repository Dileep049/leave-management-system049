'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import DashboardCard from '@/components/DashboardCard';
import Modal from '@/components/Modal';
import { CardSkeleton, TableSkeleton } from '@/components/LoadingSpinner';
import {
  Users,
  Award,
  FileSpreadsheet,
  FileClock,
  Plus,
  Edit,
  Trash2,
  Mail,
  Phone,
  User,
  Shield,
  Key,
  RefreshCw,
  AlertCircle
} from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalFaculty: 0,
    totalLeaves: 0,
    pendingLeaves: 0
  });
  const [loadingStats, setLoadingStats] = useState(true);
  
  // Tab control
  const [activeTab, setActiveTab] = useState('students'); // 'students', 'faculty'
  
  // Lists
  const [students, setStudents] = useState([]);
  const [faculty, setFaculty] = useState([]);
  const [loadingList, setLoadingList] = useState(true);
  
  // User Form Modals
  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [formData, setFormData] = useState({
    id: null,
    name: '',
    email: '',
    password: '',
    phone: '',
    department: 'Computer Science',
    roll_number: '' // student only
  });
  
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  // 1. Fetch Stats
  const fetchStats = async () => {
    try {
      const res = await fetch('/api/dashboard/stats');
      const json = await res.json();
      if (json.success) {
        setStats(json.data);
      }
    } catch (err) {
      console.error('Failed to fetch stats:', err);
    } finally {
      setLoadingStats(false);
    }
  };

  // 2. Fetch Active List
  const fetchList = async (tab = activeTab) => {
    setLoadingList(true);
    const endpoint = tab === 'students' ? '/api/admin/students' : '/api/admin/faculty';
    try {
      const res = await fetch(endpoint);
      const json = await res.json();
      if (json.success) {
        if (tab === 'students') {
          setStudents(json.data.students || []);
        } else {
          setFaculty(json.data.faculty || []);
        }
      }
    } catch (err) {
      console.error(`Failed to fetch ${tab} list:`, err);
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchStats();
    fetchList();
  }, [activeTab]);

  const handleOpenAdd = () => {
    setModalMode('add');
    setFormData({
      id: null,
      name: '',
      email: '',
      password: '',
      phone: '',
      department: 'Computer Science',
      roll_number: ''
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleOpenEdit = (userItem) => {
    setModalMode('edit');
    setFormData({
      id: userItem.id,
      name: userItem.name || '',
      email: userItem.email || '',
      password: '', // Leave blank on edit
      phone: userItem.phone || '',
      department: userItem.department || 'Computer Science',
      roll_number: userItem.roll_number || ''
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    const { id, name, email, password, phone, department, roll_number } = formData;
    
    // Validations
    if (!name || !email || !phone || !department || (activeTab === 'students' && !roll_number) || (modalMode === 'add' && !password)) {
      setFormError('Please fill in all required fields');
      setFormLoading(false);
      return;
    }

    const payload = {
      name,
      email,
      phone,
      department,
      ...(activeTab === 'students' && { roll_number }),
      ...(modalMode === 'add' && { password })
    };

    const endpoint = activeTab === 'students' 
      ? `/api/admin/students${modalMode === 'edit' ? `/${id}` : ''}`
      : `/api/admin/faculty${modalMode === 'edit' ? `/${id}` : ''}`;
      
    const method = modalMode === 'edit' ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json();
      
      if (data.success) {
        // Success
        setModalOpen(false);
        fetchList();
        fetchStats();
      } else {
        setFormError(data.message || 'Operation failed');
      }
    } catch (err) {
      setFormError('Server connection failed. Try again.');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDelete = async (userItem) => {
    const confirmDel = window.confirm(`Are you sure you want to delete ${userItem.name}? All related records will be removed.`);
    if (!confirmDel) return;

    const endpoint = activeTab === 'students' 
      ? `/api/admin/students/${userItem.id}`
      : `/api/admin/faculty/${userItem.id}`;

    try {
      const res = await fetch(endpoint, { method: 'DELETE' });
      const data = await res.json();
      
      if (data.success) {
        fetchList();
        fetchStats();
      } else {
        alert(data.message || 'Delete failed');
      }
    } catch (err) {
      alert('Failed to connect to server');
    }
  };

  return (
    <DashboardLayout breadcrumbs={[{ label: 'Control Panel' }]}>
      <div className="space-y-8 animate-fade-in">
        
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900 text-white p-8 rounded-3xl shadow-sm">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold tracking-tight">Admin Control Panel</h1>
            <p className="text-xs text-slate-400 font-semibold leading-relaxed mt-1">
              Configure student and faculty accounts, view analytics, and inspect leave statuses.
            </p>
          </div>
        </div>

        {/* Analytics Cards */}
        {loadingStats ? (
          <CardSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <DashboardCard
              title="Total Students"
              value={stats.totalStudents}
              icon={Users}
              color="indigo"
              description="Registered student profiles"
            />
            <DashboardCard
              title="Total Faculty"
              value={stats.totalFaculty}
              icon={Award}
              color="emerald"
              description="Active faculty accounts"
            />
            <DashboardCard
              title="Total Leaves"
              value={stats.totalLeaves}
              icon={FileSpreadsheet}
              color="sky"
              description="Submitted leave history"
            />
            <DashboardCard
              title="Pending Reviews"
              value={stats.pendingLeaves}
              icon={FileClock}
              color="amber"
              description="Absences awaiting decision"
            />
          </div>
        )}

        {/* Directory Management Grid */}
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4">
            
            {/* Tabs */}
            <div className="flex bg-slate-200/60 dark:bg-slate-800 p-1 rounded-xl w-fit">
              <button
                onClick={() => setActiveTab('students')}
                className={`px-5 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'students'
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                Student Accounts
              </button>
              <button
                onClick={() => setActiveTab('faculty')}
                className={`px-5 py-2 text-xs font-extrabold rounded-lg transition-all cursor-pointer ${
                  activeTab === 'faculty'
                    ? 'bg-white dark:bg-slate-700 text-slate-800 dark:text-slate-100 shadow-sm'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
                }`}
              >
                Faculty Accounts
              </button>
            </div>

            {/* Create Action */}
            <button
              onClick={handleOpenAdd}
              className="bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-2.5 px-4 rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all text-xs flex items-center justify-center space-x-1.5 cursor-pointer"
            >
              <Plus className="w-4.5 h-4.5" />
              <span>Add New {activeTab === 'students' ? 'Student' : 'Faculty'}</span>
            </button>
          </div>

          {/* List display */}
          {loadingList ? (
            <TableSkeleton rows={4} />
          ) : (
            <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl overflow-hidden shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50/75 dark:bg-slate-900/40 border-b border-slate-200/60 dark:border-slate-700/60">
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Full Name
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Email Address
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Department
                      </th>
                      {activeTab === 'students' && (
                        <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                          Roll Number
                        </th>
                      )}
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                        Phone
                      </th>
                      <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  
                  <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
                    {(activeTab === 'students' ? students : faculty).map((item) => (
                      <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors">
                        <td className="px-6 py-4 font-bold text-sm text-slate-800 dark:text-slate-100">
                          {item.name}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-650 dark:text-slate-350 font-medium">
                          {item.email}
                        </td>
                        <td className="px-6 py-4 text-sm text-slate-650 dark:text-slate-350 font-medium">
                          {item.department}
                        </td>
                        {activeTab === 'students' && (
                          <td className="px-6 py-4 text-sm text-slate-800 dark:text-slate-150 font-bold">
                            {item.roll_number}
                          </td>
                        )}
                        <td className="px-6 py-4 text-sm text-slate-500 dark:text-slate-400 font-medium">
                          {item.phone}
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end space-x-1.5">
                            <button
                              onClick={() => handleOpenEdit(item)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-105 hover:text-slate-750 dark:hover:bg-slate-700 dark:hover:text-slate-200 cursor-pointer"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDelete(item)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-650 dark:hover:bg-rose-950/20 dark:hover:text-rose-455 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {(activeTab === 'students' ? students : faculty).length === 0 && (
                      <tr>
                        <td colSpan="6" className="text-center py-10 text-xs font-semibold text-slate-400">
                          No {activeTab} accounts registered yet.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Modal: Add/Edit Form */}
        <Modal
          isOpen={modalOpen}
          onClose={() => !formLoading && setModalOpen(false)}
          title={`${modalMode === 'add' ? 'Add New' : 'Edit'} ${activeTab === 'students' ? 'Student' : 'Faculty'}`}
        >
          <form onSubmit={handleFormSubmit} className="space-y-4">
            
            {formError && (
              <div className="p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 rounded-xl flex items-start space-x-2 text-rose-700 dark:text-rose-400 text-xs font-semibold">
                <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Full Name *</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  disabled={formLoading}
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                  placeholder="Alex Mercer"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {activeTab === 'students' && (
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-500 uppercase">Roll Number *</label>
                  <input
                    type="text"
                    value={formData.roll_number}
                    onChange={(e) => setFormData(prev => ({ ...prev, roll_number: e.target.value }))}
                    disabled={formLoading || modalMode === 'edit'}
                    className="w-full px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold disabled:bg-slate-100 dark:disabled:bg-slate-800"
                    placeholder="CS2026049"
                    required
                  />
                </div>
              )}

              <div className="space-y-1 col-span-2 sm:col-span-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Phone Number *</label>
                <div className="relative">
                  <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-3.5 h-3.5" />
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    disabled={formLoading}
                    className="w-full pl-9 pr-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                    placeholder="+1 (555)"
                    required
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Department *</label>
              <select
                value={formData.department}
                onChange={(e) => setFormData(prev => ({ ...prev, department: e.target.value }))}
                disabled={formLoading}
                className="w-full px-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
              >
                <option value="Computer Science">Computer Science</option>
                <option value="Mechanical Engineering">Mechanical Engineering</option>
                <option value="Electrical Engineering">Electrical Engineering</option>
                <option value="Physics">Physics</option>
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-slate-500 uppercase">Email Address *</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  disabled={formLoading || modalMode === 'edit'}
                  className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold disabled:bg-slate-100 dark:disabled:bg-slate-800"
                  placeholder="user@college.edu"
                  required
                />
              </div>
            </div>

            {modalMode === 'add' && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase">Password *</label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    disabled={formLoading}
                    className="w-full pl-10 pr-4 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm font-semibold"
                    placeholder="••••••••"
                    required={modalMode === 'add'}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={formLoading}
              className="w-full bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-xs mt-6 cursor-pointer disabled:opacity-50"
            >
              {formLoading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                <span>{modalMode === 'add' ? 'Add User Account' : 'Save Changes'}</span>
              )}
            </button>

          </form>
        </Modal>

      </div>
    </DashboardLayout>
  );
}
