import React from 'react';
import { Clock, CheckCircle2, XCircle } from 'lucide-react';

export default function StatusBadge({ status, className = '' }) {
  const normalized = (status || 'Pending').trim().toLowerCase();

  const styles = {
    pending: {
      bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-400 dark:border-amber-500/20',
      icon: Clock,
      label: 'Pending'
    },
    approved: {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-400 dark:border-emerald-500/20',
      icon: CheckCircle2,
      label: 'Approved'
    },
    rejected: {
      bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-400 dark:border-rose-500/20',
      icon: XCircle,
      label: 'Rejected'
    }
  };

  const current = styles[normalized] || styles.pending;
  const Icon = current.icon;

  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border ${current.bg} ${className}`}
    >
      <Icon className="w-3.5 h-3.5 mr-1" />
      {current.label}
    </span>
  );
}
