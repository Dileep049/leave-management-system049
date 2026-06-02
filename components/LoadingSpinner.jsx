import React from 'react';

export function LoadingSpinner({ size = 'md', className = '' }) {
  const sizeClasses = {
    sm: 'w-4 h-4 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className={`flex justify-center items-center ${className}`}>
      <div
        className={`${sizeClasses[size] || sizeClasses.md} border-indigo-500 border-t-transparent rounded-full animate-spin`}
        role="status"
        aria-label="loading"
      />
    </div>
  );
}

export function CardSkeleton({ count = 3, className = '' }) {
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 ${className}`}>
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse">
          <div className="flex justify-between items-center mb-4">
            <div className="w-10 h-10 bg-slate-200 dark:bg-slate-700 rounded-xl" />
            <div className="h-4 w-12 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
          <div className="h-6 w-16 bg-slate-200 dark:bg-slate-700 rounded mb-2" />
          <div className="h-4 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5, className = '' }) {
  return (
    <div className={`w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl overflow-hidden animate-pulse ${className}`}>
      <div className="bg-slate-50 dark:bg-slate-900/50 p-4 border-b border-slate-200 dark:border-slate-700 flex space-x-4">
        {Array.from({ length: 5 }).map((_, idx) => (
          <div key={idx} className="h-4 flex-1 bg-slate-200 dark:bg-slate-700 rounded" />
        ))}
      </div>
      <div className="p-4 divide-y divide-slate-100 dark:divide-slate-700/50">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div key={rIdx} className="py-4 flex space-x-4">
            <div className="h-5 w-24 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-5 flex-1 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-5 w-20 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-5 w-28 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-5 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}

export function DetailSkeleton() {
  return (
    <div className="bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200 dark:border-slate-700 animate-pulse space-y-6">
      <div className="flex items-center space-x-4">
        <div className="w-16 h-16 bg-slate-200 dark:bg-slate-700 rounded-full" />
        <div className="space-y-2">
          <div className="h-6 w-48 bg-slate-200 dark:bg-slate-700 rounded" />
          <div className="h-4 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
        </div>
      </div>
      <div className="border-t border-slate-200 dark:border-slate-700 pt-6 grid grid-cols-2 gap-4">
        {Array.from({ length: 4 }).map((_, idx) => (
          <div key={idx} className="space-y-2">
            <div className="h-3 w-16 bg-slate-200 dark:bg-slate-700 rounded" />
            <div className="h-5 w-32 bg-slate-200 dark:bg-slate-700 rounded" />
          </div>
        ))}
      </div>
    </div>
  );
}
