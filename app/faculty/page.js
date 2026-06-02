'use client';

import React, { useState, useEffect } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import DashboardCard from '@/components/DashboardCard';
import LeaveTable from '@/components/LeaveTable';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { CardSkeleton, TableSkeleton } from '@/components/LoadingSpinner';
import {
  FileClock,
  CheckCircle,
  XCircle,
  FileText,
  AlertCircle,
  Check,
  X,
  MessageSquarePlus,
  Calendar
} from 'lucide-react';

export default function FacultyDashboard() {
  const { user } = useAuth();
  
  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Review Modal state
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [remark, setRemark] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [actionMessage, setActionMessage] = useState('');

  const fetchLeaves = async () => {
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
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  // Compute stats
  const pendingCount = leaves.filter(l => l.status === 'Pending').length;
  const approvedCount = leaves.filter(l => l.status === 'Approved').length;
  const rejectedCount = leaves.filter(l => l.status === 'Rejected').length;

  const handleTableAction = (action, leave) => {
    if (action === 'review') {
      setSelectedLeave(leave);
      setRemark(leave.faculty_remark || '');
      setActionMessage('');
      setModalOpen(true);
    }
  };

  const handleDecision = async (status) => {
    if (!selectedLeave) return;

    setActionLoading(true);
    setActionMessage('');

    const endpoint = `/api/faculty/${status.toLowerCase()}/${selectedLeave.id}`;

    try {
      const res = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ remark })
      });
      const data = await res.json();

      if (data.success) {
        // Update local list
        setLeaves(prev =>
          prev.map(l => (l.id === selectedLeave.id ? { ...l, status, faculty_remark: remark } : l))
        );
        setActionMessage(`Leave request has been successfully ${status.toLowerCase()}ed.`);
        
        setTimeout(() => {
          setModalOpen(false);
          setSelectedLeave(null);
        }, 1000);
      } else {
        setActionMessage(data.message || `Failed to ${status.toLowerCase()} request`);
      }
    } catch (err) {
      setActionMessage('Failed to connect to server. Try again.');
    } finally {
      setActionLoading(false);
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
    <DashboardLayout breadcrumbs={[{ label: 'Approvals Deck' }]}>
      <div className="space-y-8 animate-fade-in">
        
        {/* Welcome Banner */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-3xl p-8 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <h1 className="text-xl md:text-2xl font-extrabold text-slate-800 dark:text-slate-100">
              Department Approvals: {user?.department || 'Faculty'}
            </h1>
            <p className="text-xs text-slate-405 dark:text-slate-500 font-semibold leading-relaxed">
              Review leaves, write administrative decisions, and analyze attendance rates.
            </p>
          </div>
          <span className="text-xs font-bold px-3 py-1.5 bg-indigo-50 text-indigo-750 dark:bg-indigo-500/10 dark:text-indigo-400 rounded-xl border border-indigo-100 dark:border-indigo-550/20 shrink-0">
            {pendingCount} Awaiting Review
          </span>
        </div>

        {/* Statistics Cards */}
        {loading ? (
          <CardSkeleton count={3} />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <DashboardCard
              title="Pending Reviews"
              value={pendingCount}
              icon={FileClock}
              color="amber"
              description="Requires decision"
            />
            <DashboardCard
              title="Approved Requests"
              value={approvedCount}
              icon={CheckCircle}
              color="emerald"
              description="Cleared absence logs"
            />
            <DashboardCard
              title="Rejected Requests"
              value={rejectedCount}
              icon={XCircle}
              color="rose"
              description="Declined absences"
            />
          </div>
        )}

        {/* Applications List */}
        <div className="space-y-4">
          <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
            Active Leave Applications
          </h2>

          {loading ? (
            <TableSkeleton rows={4} />
          ) : (
            <LeaveTable
              leaves={leaves}
              userRole="faculty"
              onAction={handleTableAction}
            />
          )}
        </div>

        {/* Modal: Approval / Rejection review details */}
        {selectedLeave && (
          <Modal
            isOpen={modalOpen}
            onClose={() => {
              if (!actionLoading) {
                setModalOpen(false);
                setSelectedLeave(null);
              }
            }}
            title="Review Leave Application"
          >
            <div className="space-y-5">
              
              {/* Message Banner */}
              {actionMessage && (
                <div className={`p-4 rounded-xl flex items-start space-x-2 text-xs font-semibold border ${
                  actionMessage.includes('successful')
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-550/10 dark:text-emerald-400'
                    : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-550/10 dark:text-rose-400'
                }`}>
                  <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                  <span>{actionMessage}</span>
                </div>
              )}

              {/* Student Metadata Card */}
              <div className="bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/50 dark:border-slate-700/50 flex justify-between items-center text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block mb-0.5">Applied By</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-250">
                    {selectedLeave.student_name}
                  </span>
                  <span className="text-slate-400 block mt-0.5 font-medium">
                    {selectedLeave.roll_number} • {selectedLeave.department}
                  </span>
                </div>
                <StatusBadge status={selectedLeave.status} />
              </div>

              {/* Leave Info */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-650 dark:text-slate-400">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Leave Type</span>
                  <span className="text-slate-850 dark:text-slate-200">{selectedLeave.leave_type}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Total Duration</span>
                  <span className="text-slate-850 dark:text-slate-200">
                    {selectedLeave.total_days} {selectedLeave.total_days === 1 ? 'Day' : 'Days'}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-400 block mb-0.5">Dates</span>
                  <span className="text-slate-850 dark:text-slate-200 flex items-center">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-slate-400" />
                    {formatDate(selectedLeave.from_date)} – {formatDate(selectedLeave.to_date)}
                  </span>
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-1 text-xs">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                  Reason for leave
                </span>
                <p className="text-slate-700 dark:text-slate-300 leading-relaxed font-semibold">
                  {selectedLeave.reason}
                </p>
              </div>

              {/* Remarks Form */}
              <div className="space-y-2 border-t border-slate-100 dark:border-slate-700 pt-4">
                <label className="block text-[10px] font-bold text-slate-450 dark:text-slate-500 uppercase tracking-wider">
                  Decision Remarks
                </label>
                <div className="relative">
                  <MessageSquarePlus className="absolute left-3.5 top-3.5 text-slate-400 dark:text-slate-500 w-4.5 h-4.5" />
                  <textarea
                    rows="3"
                    value={remark}
                    onChange={(e) => setRemark(e.target.value)}
                    placeholder="Provide comments or remarks for the student..."
                    disabled={actionLoading || selectedLeave.status !== 'Pending'}
                    className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-650 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-850 dark:text-slate-100 text-sm font-semibold resize-none"
                  />
                </div>
              </div>

              {/* Action buttons (Only active if Pending) */}
              {selectedLeave.status === 'Pending' && (
                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={() => handleDecision('Rejected')}
                    disabled={actionLoading}
                    className="flex-1 bg-white hover:bg-rose-50 text-rose-650 border border-rose-200 hover:border-rose-350 dark:bg-slate-800 dark:hover:bg-rose-950/20 dark:text-rose-450 dark:border-rose-900/50 font-bold py-3 px-4 rounded-xl transition-all flex items-center justify-center space-x-1.5 text-xs cursor-pointer disabled:opacity-50"
                  >
                    <X className="w-4 h-4" />
                    <span>Reject</span>
                  </button>
                  
                  <button
                    onClick={() => handleDecision('Approved')}
                    disabled={actionLoading}
                    className="flex-1 bg-indigo-650 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-md shadow-indigo-500/10 hover:shadow-indigo-500/25 transition-all flex items-center justify-center space-x-1.5 text-xs cursor-pointer disabled:opacity-50"
                  >
                    <Check className="w-4 h-4" />
                    <span>Approve</span>
                  </button>
                </div>
              )}

            </div>
          </Modal>
        )}

      </div>
    </DashboardLayout>
  );
}
