'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import DashboardCard from '@/components/DashboardCard';
import LeaveTable from '@/components/LeaveTable';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { CardSkeleton, TableSkeleton } from '@/components/LoadingSpinner';
import {
  FileSpreadsheet,
  CheckCircle,
  Clock,
  XCircle,
  PlusSquare,
  History,
  Calendar,
  User,
  ArrowUpRight
} from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const router = useRouter();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Fetch student's leaves on mount
  useEffect(() => {
    async function fetchLeaves() {
      try {
        const res = await fetch('/api/leaves');
        const json = await res.json();
        if (json.success) {
          setLeaves(json.data.leaves || []);
        }
      } catch (err) {
        console.error('Failed to fetch leaves:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaves();
  }, []);

  // Compute Stats
  const totalApplied = leaves.length;
  const approvedCount = leaves.filter(l => l.status === 'Approved').length;
  const pendingCount = leaves.filter(l => l.status === 'Pending').length;
  const rejectedCount = leaves.filter(l => l.status === 'Rejected').length;

  const handleTableAction = async (action, leave) => {
    if (action === 'view') {
      setSelectedLeave(leave);
      setModalOpen(true);
    } else if (action === 'edit') {
      router.push(`/apply-leave?id=${leave.id}`);
    } else if (action === 'delete') {
      const confirmDelete = window.confirm('Are you sure you want to delete/cancel this leave request?');
      if (confirmDelete) {
        try {
          const res = await fetch(`/api/leaves/${leave.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            setLeaves(prev => prev.filter(l => l.id !== leave.id));
          } else {
            alert(data.message || 'Failed to delete leave request');
          }
        } catch (err) {
          alert('Failed to connect to server');
        }
      }
    }
  };

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <DashboardLayout breadcrumbs={[{ label: 'Dashboard' }]}>
      <div className="space-y-8 animate-fade-in">
        
        {/* Welcome Banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl p-8 text-white shadow-lg shadow-indigo-500/10">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -translate-y-1/3" />
          <div className="relative z-10 space-y-2">
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Welcome Back, {user?.name || 'Student'}!
            </h1>
            <p className="text-xs md:text-sm text-indigo-100 max-w-xl leading-relaxed font-semibold">
              Manage your academic absences, submit supporting attachments, and monitor your authorization history in one place.
            </p>
          </div>
        </div>

        {/* Statistics Cards */}
        {loading ? (
          <CardSkeleton count={4} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <DashboardCard
              title="Applied Leaves"
              value={totalApplied}
              icon={FileSpreadsheet}
              color="indigo"
              description="Submitted requests"
            />
            <DashboardCard
              title="Approved"
              value={approvedCount}
              icon={CheckCircle}
              color="emerald"
              description="Authorised absences"
            />
            <DashboardCard
              title="Pending"
              value={pendingCount}
              icon={Clock}
              color="amber"
              description="Awaiting department review"
            />
            <DashboardCard
              title="Rejected"
              value={rejectedCount}
              icon={XCircle}
              color="rose"
              description="Declined requests"
            />
          </div>
        )}

        {/* Bottom Panel Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Recent Activity Table (Left) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Recent Leave Submissions
              </h2>
              <Link
                href="/leave-history"
                className="text-xs font-bold text-indigo-650 hover:underline dark:text-indigo-400 flex items-center"
              >
                <span>View Full History</span>
                <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
              </Link>
            </div>

            {loading ? (
              <TableSkeleton rows={3} />
            ) : (
              <LeaveTable
                leaves={leaves.slice(0, 4)} // Show only top 4 leaves
                userRole="student"
                onAction={handleTableAction}
              />
            )}
          </div>

          {/* Quick Actions Panel (Right) */}
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Quick Actions
            </h2>
            <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm space-y-4">
              <Link
                href="/apply-leave"
                className="flex items-center space-x-3.5 p-4 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/25 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all cursor-pointer group"
              >
                <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-105 transition-transform">
                  <PlusSquare className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    Apply for New Leave
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
                    Submit sick, casual, or academic leave
                  </span>
                </div>
              </Link>

              <Link
                href="/leave-history"
                className="flex items-center space-x-3.5 p-4 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/25 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all cursor-pointer group"
              >
                <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-105 transition-transform">
                  <History className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    View Leave Logs
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
                    Search and filter historical logs
                  </span>
                </div>
              </Link>

              <Link
                href="/profile"
                className="flex items-center space-x-3.5 p-4 rounded-xl border border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-900/25 hover:border-indigo-500 dark:hover:border-indigo-500 hover:bg-indigo-50/30 dark:hover:bg-indigo-900/10 transition-all cursor-pointer group"
              >
                <div className="p-2.5 bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 rounded-xl group-hover:scale-105 transition-transform">
                  <User className="w-5 h-5" />
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-slate-200">
                    Configure Profile Settings
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-semibold mt-0.5">
                    Update phone details and passwords
                  </span>
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Modal: View Details */}
        {selectedLeave && (
          <Modal
            isOpen={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setSelectedLeave(null);
            }}
            title="Leave Request Details"
          >
            <div className="space-y-6">
              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {selectedLeave.leave_type}
                  </h4>
                  <p className="text-xs text-slate-450 dark:text-slate-500 flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1" />
                    {formatDate(selectedLeave.from_date)} – {formatDate(selectedLeave.to_date)}
                  </p>
                </div>
                <StatusBadge status={selectedLeave.status} />
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Duration</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {selectedLeave.total_days} {selectedLeave.total_days === 1 ? 'Day' : 'Days'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Submitted On</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {formatDate(selectedLeave.created_at)}
                  </span>
                </div>
              </div>

              <div className="border-t border-slate-100 dark:border-slate-700 pt-4 space-y-1 text-xs">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                  Reason for absence
                </span>
                <p className="text-slate-700 dark:text-slate-350 leading-relaxed font-semibold">
                  {selectedLeave.reason}
                </p>
              </div>

              {selectedLeave.faculty_remark && (
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl space-y-1 text-xs animate-fade-in">
                  <span className="text-[10px] text-slate-450 font-bold block uppercase tracking-wider">
                    Faculty Remarks
                  </span>
                  <p className="text-slate-700 dark:text-slate-300 font-semibold italic">
                    "{selectedLeave.faculty_remark}"
                  </p>
                </div>
              )}
            </div>
          </Modal>
        )}

      </div>
    </DashboardLayout>
  );
}
