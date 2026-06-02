import React from 'react';

export default function DashboardCard({
  title,
  value,
  icon: Icon,
  description,
  trend,
  trendType = 'neutral', // 'up', 'down', 'neutral'
  color = 'indigo'
}) {
  const colorStyles = {
    indigo: {
      bg: 'bg-indigo-50 dark:bg-indigo-500/10 text-indigo-600 dark:text-indigo-400',
      border: 'hover:border-indigo-200 dark:hover:border-indigo-900/50'
    },
    amber: {
      bg: 'bg-amber-50 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400',
      border: 'hover:border-amber-200 dark:hover:border-amber-900/50'
    },
    emerald: {
      bg: 'bg-emerald-50 dark:bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
      border: 'hover:border-emerald-200 dark:hover:border-emerald-900/50'
    },
    rose: {
      bg: 'bg-rose-50 dark:bg-rose-500/10 text-rose-600 dark:text-rose-400',
      border: 'hover:border-rose-200 dark:hover:border-rose-900/50'
    },
    sky: {
      bg: 'bg-sky-50 dark:bg-sky-500/10 text-sky-600 dark:text-sky-400',
      border: 'hover:border-sky-200 dark:hover:border-sky-900/50'
    }
  };

  const currentColors = colorStyles[color] || colorStyles.indigo;

  const trendStyles = {
    up: 'text-emerald-600 dark:text-emerald-400',
    down: 'text-rose-600 dark:text-rose-400',
    neutral: 'text-slate-500 dark:text-slate-400'
  };

  return (
    <div className={`bg-white dark:bg-slate-800 p-6 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 shadow-sm transition-all duration-300 hover:shadow-md hover:-translate-y-0.5 ${currentColors.border}`}>
      <div className="flex justify-between items-start">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-slate-500 dark:text-slate-400 tracking-wide uppercase">
            {title}
          </p>
          <h3 className="text-3xl font-bold text-slate-800 dark:text-slate-100 tracking-tight">
            {value}
          </h3>
        </div>
        
        {Icon && (
          <div className={`p-3 rounded-xl ${currentColors.bg} shrink-0`}>
            <Icon className="w-6 h-6" />
          </div>
        )}
      </div>

      {(description || trend) && (
        <div className="mt-4 flex items-center space-x-1.5 text-xs">
          {trend && (
            <span className={`font-bold ${trendStyles[trendType]}`}>
              {trend}
            </span>
          )}
          {description && (
            <span className="text-slate-500 dark:text-slate-400 font-medium">
              {description}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
