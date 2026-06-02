'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import LeaveTable from '@/components/LeaveTable';
import SearchBar from '@/components/SearchBar';
import Pagination from '@/components/Pagination';
import Modal from '@/components/Modal';
import StatusBadge from '@/components/StatusBadge';
import { useAuth } from '@/context/AuthContext';
import { TableSkeleton } from '@/components/LoadingSpinner';
import { Calendar, History, ClipboardList, ArrowUpRight } from 'lucide-react';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Requests' },
  { value: 'pending', label: 'Pending Only' },
  { value: 'approved', label: 'Approved Only' },
  { value: 'rejected', label: 'Rejected Only' }
];

export default function LeaveHistoryPage() {
  const { user } = useAuth();
  const router = useRouter();

  const [leaves, setLeaves] = useState([]);
  const [loading, setLoading] = useState(true);

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  
  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;

  // View Modal state
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);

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

  const handleTableAction = async (action, leave) => {
    if (action === 'view' || action === 'review') {
      setSelectedLeave(leave);
      setModalOpen(true);
    } else if (action === 'edit') {
      router.push(`/apply-leave?id=${leave.id}`);
    } else if (action === 'delete') {
      const confirmDelete = window.confirm('Are you sure you want to cancel/delete this leave request?');
      if (confirmDelete) {
        try {
          const res = await fetch(`/api/leaves/${leave.id}`, { method: 'DELETE' });
          const data = await res.json();
          if (data.success) {
            setLeaves(prev => prev.filter(l => l.id !== leave.id));
          } else {
            alert(data.message || 'Failed to delete request');
          }
        } catch (err) {
          alert('Failed to connect to server');
        }
      }
    }
  };

  // Filter and search logic
  const filteredLeaves = leaves.filter((leave) => {
    // 1. Status Filter
    if (statusFilter !== 'all' && leave.status.toLowerCase() !== statusFilter) {
      return false;
    }

    // 2. Search Text filter
    const term = searchTerm.toLowerCase().trim();
    if (!term) return true;

    const studentName = (leave.student_name || '').toLowerCase();
    const rollNumber = (leave.roll_number || '').toLowerCase();
    const leaveType = (leave.leave_type || '').toLowerCase();
    const reason = (leave.reason || '').toLowerCase();

    return (
      studentName.includes(term) ||
      rollNumber.includes(term) ||
      leaveType.includes(term) ||
      reason.includes(term)
    );
  });

  // Pagination calculation
  const totalPages = Math.ceil(filteredLeaves.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedLeaves = filteredLeaves.slice(startIndex, startIndex + itemsPerPage);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, statusFilter]);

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
    <DashboardLayout breadcrumbs={[{ label: 'Leave Logs' }]}>
      <div className="space-y-6 animate-fade-in">
        
        {/* Header Summary */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-6 rounded-2xl shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 rounded-xl">
              <History className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-850 dark:text-slate-100">
                Absence History & Logs
              </h1>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold leading-relaxed mt-0.5">
                {user?.role === 'student'
                  ? 'Audit your submitted leave applications and check review comments'
                  : 'Search and inspect university-wide student leave logs'}
              </p>
            </div>
          </div>
        </div>

        {/* Search and Filters Bar */}
        <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm">
          <SearchBar
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder={
              user?.role === 'student'
                ? 'Search by leave type or reason...'
                : 'Search by student name, roll number, type...'
            }
            filters={FILTER_OPTIONS}
            activeFilter={statusFilter}
            onFilterChange={setStatusFilter}
          />
        </div>

        {/* Table Content */}
        {loading ? (
          <TableSkeleton rows={itemsPerPage} />
        ) : (
          <div className="space-y-4">
            <LeaveTable
              leaves={paginatedLeaves}
              userRole={user?.role}
              onAction={handleTableAction}
            />

            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          </div>
        )}

        {/* Modal: View Details */}
        {selectedLeave && (
          <Modal
            isOpen={modalOpen}
            onClose={() => {
              setModalOpen(false);
              setSelectedLeave(null);
            }}
            title="Leave Log Details"
          >
            <div className="space-y-6">
              
              {/* Status Indicator */}
              <div className="flex justify-between items-center bg-slate-50 dark:bg-slate-900/40 p-4 rounded-xl border border-slate-200/50 dark:border-slate-700/50 text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold block mb-0.5">Submitted By</span>
                  <span className="font-extrabold text-slate-800 dark:text-slate-250">
                    {selectedLeave.student_name || user?.name}
                  </span>
                  <span className="text-slate-450 block mt-0.5 font-medium">
                    {selectedLeave.roll_number || user?.roll_number || 'N/A'} • {selectedLeave.department || user?.department || 'N/A'}
                  </span>
                </div>
                <StatusBadge status={selectedLeave.status} />
              </div>

              {/* Leave Info */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold text-slate-600 dark:text-slate-400">
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Leave Type</span>
                  <span className="text-slate-800 dark:text-slate-200">{selectedLeave.leave_type}</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 block mb-0.5">Duration</span>
                  <span className="text-slate-800 dark:text-slate-200">
                    {selectedLeave.total_days} {selectedLeave.total_days === 1 ? 'Day' : 'Days'}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-slate-400 block mb-0.5">Absence Dates</span>
                  <span className="text-slate-800 dark:text-slate-200 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                    {formatDate(selectedLeave.from_date)} – {formatDate(selectedLeave.to_date)}
                  </span>
                </div>
              </div>

              {/* Reason */}
              <div className="space-y-1 text-xs">
                <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                  Reason for leave
                </span>
                <p className="text-slate-700 dark:text-slate-350 leading-relaxed font-semibold">
                  {selectedLeave.reason}
                </p>
              </div>

              {/* Faculty Remarks */}
              {selectedLeave.faculty_remark && (
                <div className="p-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-700/50 rounded-xl space-y-1 text-xs">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">
                    Approval / Rejection remarks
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
