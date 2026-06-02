import React from 'react';
import StatusBadge from './StatusBadge';
import { Calendar, Edit, Trash2, Eye, ClipboardList } from 'lucide-react';

export default function LeaveTable({ leaves = [], userRole = 'student', onAction }) {
  
  // Format Date to nice readable format
  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isStudent = userRole.toLowerCase() === 'student';
  const isFaculty = userRole.toLowerCase() === 'faculty';
  const isAdmin = userRole.toLowerCase() === 'admin';

  if (!leaves || leaves.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 p-6">
        <div className="p-4 bg-slate-50 dark:bg-slate-700/30 rounded-full mb-4">
          <ClipboardList className="w-10 h-10 text-slate-400 dark:text-slate-500" />
        </div>
        <h3 className="text-base font-bold text-slate-800 dark:text-slate-100 mb-1">
          No Leave Records Found
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm">
          There are no leave applications submitted under this view.
        </p>
      </div>
    );
  }

  return (
    <div className="w-full bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl overflow-hidden shadow-sm">
      <div className="w-full overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/75 dark:bg-slate-900/40 border-b border-slate-200/60 dark:border-slate-700/60">
              {(!isStudent) && (
                <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                  Student
                </th>
              )}
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Leave Type
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Duration
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-center">
                Days
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-4 text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider text-right">
                Actions
              </th>
            </tr>
          </thead>
          
          <tbody className="divide-y divide-slate-100 dark:divide-slate-700/60">
            {leaves.map((leave) => (
              <tr
                key={leave.id}
                className="hover:bg-slate-50/50 dark:hover:bg-slate-900/10 transition-colors"
              >
                {/* Student Profile Info (Faculty/Admin view) */}
                {(!isStudent) && (
                  <td className="px-6 py-4">
                    <div className="flex flex-col">
                      <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                        {leave.student_name || 'Student'}
                      </span>
                      <span className="text-xs text-slate-400 dark:text-slate-500">
                        {leave.roll_number || 'N/A'} • {leave.department || 'N/A'}
                      </span>
                    </div>
                  </td>
                )}

                {/* Leave Type */}
                <td className="px-6 py-4">
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {leave.leave_type}
                  </span>
                </td>

                {/* Duration */}
                <td className="px-6 py-4">
                  <div className="flex items-center text-sm text-slate-600 dark:text-slate-300 font-medium">
                    <Calendar className="w-4 h-4 mr-2 text-slate-400" />
                    <span>
                      {formatDate(leave.from_date)} – {formatDate(leave.to_date)}
                    </span>
                  </div>
                </td>

                {/* Total Days */}
                <td className="px-6 py-4 text-sm font-bold text-slate-800 dark:text-slate-100 text-center">
                  {leave.total_days}
                </td>

                {/* Status Badges */}
                <td className="px-6 py-4">
                  <StatusBadge status={leave.status} />
                </td>

                {/* Action Buttons */}
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end space-x-2">
                    {isStudent && (
                      <>
                        <button
                          onClick={() => onAction('view', leave)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-700 dark:hover:text-slate-200 transition-all cursor-pointer"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        {leave.status === 'Pending' && (
                          <>
                            <button
                              onClick={() => onAction('edit', leave)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:text-indigo-600 dark:hover:text-indigo-400 transition-all cursor-pointer"
                              title="Edit Leave"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => onAction('delete', leave)}
                              className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-900/30 hover:text-rose-600 dark:hover:text-rose-400 transition-all cursor-pointer"
                              title="Delete Leave"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </>
                        )}
                      </>
                    )}

                    {(isFaculty || isAdmin) && (
                      <button
                        onClick={() => onAction('review', leave)}
                        className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                          leave.status === 'Pending'
                            ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shadow-indigo-500/25'
                            : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-700 dark:hover:bg-slate-600 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>{leave.status === 'Pending' ? 'Review' : 'View'}</span>
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
