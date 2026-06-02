import React from 'react';
import Link from 'next/link';
import { GraduationCap } from 'lucide-react';

export default function Footer({ isDashboard = false }) {
  const currentYear = new Date().getFullYear();

  // If in dashboard, render a simple single line footer
  if (isDashboard) {
    return (
      <footer className="w-full py-4 px-6 border-t border-slate-200/50 dark:border-slate-800/50 text-center text-[10px] font-semibold text-slate-400">
        <span>© {currentYear} EduLeave College Management System. All rights reserved.</span>
      </footer>
    );
  }

  // Otherwise, render full professional landing footer
  return (
    <footer className="w-full bg-slate-900 text-slate-400 border-t border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-6 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        
        {/* Info Column */}
        <div className="space-y-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
              <GraduationCap className="w-5 h-5" />
            </div>
            <span className="font-extrabold text-base tracking-tight text-white">
              EduLeave
            </span>
          </div>
          <p className="text-xs leading-relaxed text-slate-400">
            A comprehensive, digital-first leave management solution built to streamline request pathways, verify reasons, and deliver department insights.
          </p>
        </div>

        {/* Quick Links Column */}
        <div className="space-y-3">
          <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Quick Navigation
          </h5>
          <ul className="space-y-2 text-xs font-semibold">
            <li>
              <Link href="#features" className="hover:text-indigo-400 transition-colors">
                Key Features
              </Link>
            </li>
            <li>
              <Link href="#statistics" className="hover:text-indigo-400 transition-colors">
                System Impact
              </Link>
            </li>
            <li>
              <Link href="#about" className="hover:text-indigo-400 transition-colors">
                About the Platform
              </Link>
            </li>
          </ul>
        </div>

        {/* Role Portals Column */}
        <div className="space-y-3">
          <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Access Portals
          </h5>
          <ul className="space-y-2 text-xs font-semibold">
            <li>
              <Link href="/login" className="hover:text-indigo-400 transition-colors">
                Student Sign In
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-indigo-400 transition-colors">
                Faculty Sign In
              </Link>
            </li>
            <li>
              <Link href="/login" className="hover:text-indigo-400 transition-colors">
                Administrator Sign In
              </Link>
            </li>
          </ul>
        </div>

        {/* Contact info Column */}
        <div className="space-y-3">
          <h5 className="text-xs font-bold text-slate-200 uppercase tracking-wider">
            Support Desk
          </h5>
          <p className="text-xs text-slate-400 leading-relaxed font-semibold">
            EduLeave University Campus<br />
            100 Innovation Parkway, Suite 500<br />
            Email: <span className="text-indigo-400">support@eduleave.edu</span>
          </p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-6 border-t border-slate-800 text-center text-xs">
        <p>© {currentYear} EduLeave College Management System. All rights reserved.</p>
      </div>
    </footer>
  );
}
