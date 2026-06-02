import React, { useState, useEffect } from 'react';
import { Calendar, FileText, Upload, AlertCircle, RefreshCw } from 'lucide-react';

const LEAVE_TYPES = [
  { value: 'Sick Leave', label: 'Sick Leave' },
  { value: 'Casual Leave', label: 'Casual Leave' },
  { value: 'Academic Leave', label: 'Academic Leave' },
  { value: 'Duty Leave', label: 'Duty Leave' },
  { value: 'Medical Leave', label: 'Medical Leave' }
];

export default function LeaveForm({ onSubmit, initialData = null, isLoading = false }) {
  const [formData, setFormData] = useState({
    leave_type: 'Sick Leave',
    from_date: '',
    to_date: '',
    reason: '',
  });

  const [document, setDocument] = useState(null);
  const [error, setError] = useState('');
  const [totalDays, setTotalDays] = useState(0);

  // Initialize data on edit mode
  useEffect(() => {
    if (initialData) {
      const formatDate = (dateStr) => {
        if (!dateStr) return '';
        const d = new Date(dateStr);
        return d.toISOString().split('T')[0];
      };

      setFormData({
        leave_type: initialData.leave_type || 'Sick Leave',
        from_date: formatDate(initialData.from_date),
        to_date: formatDate(initialData.to_date),
        reason: initialData.reason || '',
      });
    }
  }, [initialData]);

  // Recalculate total days dynamically when dates change
  useEffect(() => {
    if (formData.from_date && formData.to_date) {
      const start = new Date(formData.from_date);
      const end = new Date(formData.to_date);
      
      if (!isNaN(start.getTime()) && !isNaN(end.getTime()) && end >= start) {
        const diffTime = Math.abs(end - start);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
        setTotalDays(diffDays);
        setError('');
      } else if (end < start) {
        setTotalDays(0);
        setError('End date cannot be earlier than start date');
      } else {
        setTotalDays(0);
      }
    } else {
      setTotalDays(0);
    }
  }, [formData.from_date, formData.to_date]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setDocument(file);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');

    const { leave_type, from_date, to_date, reason } = formData;

    if (!leave_type || !from_date || !to_date || !reason.trim()) {
      setError('Please fill in all required fields');
      return;
    }

    const start = new Date(from_date);
    const end = new Date(to_date);

    if (end < start) {
      setError('End date cannot be earlier than start date');
      return;
    }

    // Submit payload
    onSubmit({
      ...formData,
      total_days: totalDays,
      fileName: document ? document.name : null
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-rose-50 dark:bg-rose-500/10 border border-rose-200 dark:border-rose-500/25 rounded-xl flex items-start space-x-2 text-rose-700 dark:text-rose-400 text-sm font-medium">
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Leave Type Select */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Leave Type *
        </label>
        <select
          name="leave_type"
          value={formData.leave_type}
          onChange={handleChange}
          disabled={isLoading}
          className="w-full px-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm font-medium transition-all"
        >
          {LEAVE_TYPES.map(type => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      {/* Date Range Fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            Start Date *
          </label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4" />
            <input
              type="date"
              name="from_date"
              value={formData.from_date}
              onChange={handleChange}
              disabled={isLoading}
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm font-medium transition-all"
              required
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
            End Date *
          </label>
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4" />
            <input
              type="date"
              name="to_date"
              value={formData.to_date}
              onChange={handleChange}
              disabled={isLoading}
              className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm font-medium transition-all"
              required
            />
          </div>
        </div>
      </div>

      {/* Total Days Indicator */}
      {totalDays > 0 && (
        <div className="px-4 py-3 bg-indigo-50 dark:bg-indigo-500/10 border border-indigo-100 dark:border-indigo-500/20 rounded-xl flex justify-between items-center text-indigo-700 dark:text-indigo-400 text-sm font-semibold">
          <span>Leave Duration:</span>
          <span>
            {totalDays} {totalDays === 1 ? 'Day' : 'Days'}
          </span>
        </div>
      )}

      {/* Reason for Leave */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Reason for Leave *
        </label>
        <div className="relative">
          <FileText className="absolute left-4 top-4 text-slate-400 dark:text-slate-500 w-4 h-4" />
          <textarea
            name="reason"
            rows="4"
            value={formData.reason}
            onChange={handleChange}
            placeholder="Please detail the reason for your leave request..."
            disabled={isLoading}
            className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm font-medium transition-all resize-none"
            required
          />
        </div>
      </div>

      {/* File Dropzone */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
          Supporting Document (Optional)
        </label>
        <div className="border-2 border-dashed border-slate-200 dark:border-slate-700 hover:border-indigo-500 dark:hover:border-indigo-400 rounded-xl p-6 transition-all relative flex flex-col items-center justify-center text-center cursor-pointer">
          <input
            type="file"
            onChange={handleFileChange}
            disabled={isLoading}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            accept=".pdf,.png,.jpg,.jpeg"
          />
          <Upload className="w-8 h-8 text-slate-400 mb-2 dark:text-slate-600" />
          <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
            {document ? document.name : 'Click or Drag file to upload'}
          </span>
          <span className="text-xs text-slate-400 dark:text-slate-500 mt-1 font-medium">
            PDF, PNG, JPG, JPEG up to 5MB
          </span>
        </div>
      </div>

      {/* Submit Button */}
      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold py-3.5 px-4 rounded-xl shadow-md shadow-indigo-500/20 hover:shadow-indigo-500/30 transition-all flex justify-center items-center space-x-2 cursor-pointer"
      >
        {isLoading ? (
          <>
            <RefreshCw className="w-4 h-4 animate-spin" />
            <span>Submitting Application...</span>
          </>
        ) : (
          <span>{initialData ? 'Update Leave Request' : 'Submit Leave Request'}</span>
        )}
      </button>
    </form>
  );
}
