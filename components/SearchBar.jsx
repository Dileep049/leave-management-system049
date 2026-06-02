import React from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';

export default function SearchBar({
  value,
  onChange,
  placeholder = 'Search...',
  filters = [],
  activeFilter = '',
  onFilterChange,
  className = ''
}) {
  return (
    <div className={`space-y-3 ${className}`}>
      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-slate-500 w-5 h-5" />
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="w-full pl-11 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 shadow-sm transition-all text-sm"
        />
      </div>

      {filters && filters.length > 0 && (
        <div className="flex items-center space-x-2 overflow-x-auto pb-1">
          <span className="flex items-center text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1 shrink-0">
            <SlidersHorizontal className="w-3.5 h-3.5 mr-1" />
            Filter by:
          </span>
          {filters.map((filter) => (
            <button
              key={filter.value}
              onClick={() => onFilterChange && onFilterChange(filter.value)}
              className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === filter.value
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-500/25'
                  : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-700/50'
              }`}
            >
              {filter.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
