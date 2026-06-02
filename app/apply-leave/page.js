'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import DashboardLayout from '@/components/DashboardLayout';
import LeaveForm from '@/components/LeaveForm';
import { LoadingSpinner } from '@/components/LoadingSpinner';
import { AlertCircle, PlusCircle, PencilLine, CheckCircle2 } from 'lucide-react';

export default function ApplyLeavePage() {
  const router = useRouter();
  
  const [editId, setEditId] = useState(null);
  const [initialData, setInitialData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  
  const [message, setMessage] = useState({ type: '', text: '' });

  // 1. Detect edit parameter on mount safely using window.location
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');
    
    if (id) {
      setEditId(id);
      fetchLeaveDetail(id);
    }
  }, []);

  const fetchLeaveDetail = async (id) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/leaves/${id}`);
      const json = await res.json();
      
      if (json.success && json.data?.leave) {
        // Double check status to prevent editing approved/rejected requests
        if (json.data.leave.status !== 'Pending') {
          setMessage({
            type: 'error',
            text: 'Cannot edit this leave request as it has already been processed.'
          });
          setInitialData(null);
        } else {
          setInitialData(json.data.leave);
        }
      } else {
        setMessage({ type: 'error', text: json.message || 'Leave request details not found.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Failed to fetch leave request details.' });
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = async (formData) => {
    setSubmitLoading(true);
    setMessage({ type: '', text: '' });
    
    const endpoint = editId ? `/api/leaves/${editId}` : '/api/leaves';
    const method = editId ? 'PUT' : 'POST';

    try {
      const res = await fetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      const data = await res.json();

      if (data.success) {
        setMessage({
          type: 'success',
          text: editId 
            ? 'Leave request updated successfully! Redirecting...' 
            : 'Leave request submitted successfully! Redirecting...'
        });
        
        // Redirect to leave history after a short pause
        setTimeout(() => {
          router.push('/leave-history');
        }, 1500);
      } else {
        setMessage({ type: 'error', text: data.message || 'Failed to submit leave request.' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Server connection failed. Please try again.' });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <DashboardLayout
      breadcrumbs={[
        { label: 'Leave Logs', href: '/leave-history' },
        { label: editId ? 'Edit Leave' : 'Apply Leave' }
      ]}
    >
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        
        {/* Title Header Banner */}
        <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-6 rounded-2xl flex items-center space-x-3 shadow-sm">
          <div className="p-3 bg-indigo-50 dark:bg-indigo-500/10 text-indigo-650 dark:text-indigo-400 rounded-xl">
            {editId ? <PencilLine className="w-6 h-6" /> : <PlusCircle className="w-6 h-6" />}
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-850 dark:text-slate-100">
              {editId ? 'Modify Leave Application' : 'Submit Leave Application'}
            </h1>
            <p className="text-[11px] text-slate-400 dark:text-slate-500 font-semibold leading-relaxed mt-0.5">
              {editId 
                ? 'Update dates, type or reason for your pending request' 
                : 'Complete the form below to apply for an academic leave'}
            </p>
          </div>
        </div>

        {/* Message Banner */}
        {message.text && (
          <div className={`p-4 rounded-xl flex items-start space-x-2 text-xs font-semibold border ${
            message.type === 'success'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-550/10 dark:text-emerald-450'
              : 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-550/10 dark:text-rose-450'
          }`}>
            {message.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 animate-pulse" />
            )}
            <span>{message.text}</span>
          </div>
        )}

        {/* Form area */}
        {loading ? (
          <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-8 rounded-2xl flex flex-col justify-center items-center h-64">
            <LoadingSpinner size="lg" />
            <span className="text-xs text-slate-400 mt-4 tracking-wider uppercase font-semibold">
              Loading Details...
            </span>
          </div>
        ) : (
          // Only show form if not editing OR if initialData is successfully fetched
          (!editId || initialData) && (
            <div className="bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 p-8 rounded-2xl shadow-sm">
              <LeaveForm
                onSubmit={handleFormSubmit}
                initialData={initialData}
                isLoading={submitLoading}
              />
            </div>
          )
        )}

      </div>
    </DashboardLayout>
  );
}
