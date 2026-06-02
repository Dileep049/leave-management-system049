'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useAuth } from '@/context/AuthContext';
import {
  FileText,
  ShieldCheck,
  TrendingUp,
  Clock,
  Sparkles,
  ChevronRight,
  Mail,
  Phone,
  MapPin,
  Send,
  CheckCircle,
  GraduationCap
} from 'lucide-react';

export default function LandingPage() {
  const { theme, toggleTheme } = useAuth();
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  const handleContactSubmit = (e) => {
    e.preventDefault();
    if (contactForm.name && contactForm.email && contactForm.message) {
      setSubmitted(true);
      setContactForm({ name: '', email: '', message: '' });
      setTimeout(() => setSubmitted(false), 4000);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      {/* Navigation */}
      <Navbar theme={theme} onToggleTheme={toggleTheme} isDashboard={false} />

      {/* Hero Section */}
      <section className="relative pt-24 pb-20 md:pt-32 md:pb-28 overflow-hidden bg-slate-50 dark:bg-slate-950 transition-colors">
        {/* Decorative Gradients */}
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-indigo-500/10 dark:bg-indigo-400/5 rounded-full blur-3xl -translate-y-1/2" />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-violet-500/10 dark:bg-violet-400/5 rounded-full blur-3xl translate-y-1/2" />

        <div className="max-w-7xl mx-auto px-6 relative text-center space-y-6">
          <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 dark:bg-indigo-500/10 dark:text-indigo-400 border border-indigo-100 dark:border-indigo-500/20">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EduLeave v2.0 Released</span>
          </span>
          
          <h1 className="text-4xl md:text-6xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight leading-tight max-w-4xl mx-auto">
            Modernize Your Campus{' '}
            <span className="bg-gradient-to-r from-indigo-600 to-violet-600 dark:from-indigo-400 dark:to-violet-400 bg-clip-text text-transparent">
              Leave Workflows
            </span>
          </h1>

          <p className="text-base md:text-lg text-slate-500 dark:text-slate-400 max-w-2xl mx-auto leading-relaxed font-medium">
            A comprehensive, digital-first leave management solution built for students, faculty, and administrators. Streamline requests, verify attachments, and monitor department-wide analytics.
          </p>

          <div className="flex flex-col sm:flex-row justify-center items-center gap-4 pt-4">
            <Link
              href="/login"
              className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3.5 px-8 rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-indigo-500/35 transition-all text-sm flex items-center justify-center space-x-2"
            >
              <span>Go to Sign In</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="w-full sm:w-auto bg-white hover:bg-slate-50 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-3.5 px-8 rounded-xl border border-slate-200 dark:border-slate-700 transition-all text-sm flex items-center justify-center"
            >
              Explore Features
            </a>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
              Platform Features
            </h2>
            <p className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Tailored workspaces for every user role
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Card 1 */}
            <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:shadow-md transition-all space-y-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-450 rounded-xl w-fit">
                <FileText className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                1-Click Leave Applications
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Students can select leave types, select dates, supply reasons, upload medical or academic documents, and track approval states in real-time.
              </p>
            </div>

            {/* Card 2 */}
            <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:shadow-md transition-all space-y-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-450 rounded-xl w-fit">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Faculty Review Deck
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Faculty members receive department-filtered applications. They can review attachments, write comments, and approve or reject submissions instantly.
              </p>
            </div>

            {/* Card 3 */}
            <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 hover:shadow-md transition-all space-y-4">
              <div className="p-3 bg-indigo-100 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-450 rounded-xl w-fit">
                <TrendingUp className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Admin Control & Analytics
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-medium">
                Administrators can register students and faculty members, monitor system-wide statistics, and view aggregated reports and charts.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Impact Statistics Section */}
      <section id="statistics" className="py-16 bg-indigo-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,var(--color-indigo-800),transparent)]" />
        <div className="max-w-7xl mx-auto px-6 relative grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          <div className="space-y-1">
            <h4 className="text-4xl md:text-5xl font-extrabold tracking-tight">10k+</h4>
            <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">Active Students</p>
          </div>
          <div className="space-y-1">
            <h4 className="text-4xl md:text-5xl font-extrabold tracking-tight">500+</h4>
            <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">Faculty Officers</p>
          </div>
          <div className="space-y-1">
            <h4 className="text-4xl md:text-5xl font-extrabold tracking-tight">99.8%</h4>
            <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">Submission Uptime</p>
          </div>
          <div className="space-y-1">
            <h4 className="text-4xl md:text-5xl font-extrabold tracking-tight">3.2 Hrs</h4>
            <p className="text-xs font-semibold text-indigo-200 uppercase tracking-wider">Avg. Response Time</p>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 bg-slate-50 dark:bg-slate-950 transition-colors">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <div className="space-y-2">
              <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400 uppercase tracking-wider">
                Our Mission
              </span>
              <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight leading-tight">
                Empowering Universities Through Process Automation
              </h2>
            </div>
            
            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed font-semibold">
              Traditional paper-based leaves often cause scheduling delays, lost documentation, and poor record-keeping. EduLeave solves these bottlenecks by digitizing the entire verification workflow in a single centralized space.
            </p>
            
            <div className="space-y-3">
              <div className="flex items-center space-x-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <span>Secure JWT-verified sessions and role boundaries.</span>
              </div>
              <div className="flex items-center space-x-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <span>Responsive SaaS dashboards optimized for desktop and mobile layouts.</span>
              </div>
              <div className="flex items-center space-x-3 text-xs font-semibold text-slate-700 dark:text-slate-300">
                <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                <span>Live status tracking and historical databases.</span>
              </div>
            </div>
          </div>

          <div className="relative flex justify-center">
            {/* Visual Decorative Box */}
            <div className="w-full max-w-md h-80 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-600 flex flex-col items-center justify-center text-white shadow-xl p-8 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full blur-xl" />
              <GraduationCap className="w-16 h-16 mb-4 animate-bounce" />
              <h4 className="text-lg font-extrabold mb-1">Campus Leave Automation</h4>
              <p className="text-xs text-indigo-100 text-center font-medium">
                EduLeave brings security, auditability, and speed to institutional workflows.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-20 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 transition-colors">
        <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Info Side */}
          <div className="space-y-6">
            <h2 className="text-3xl font-extrabold text-slate-800 dark:text-slate-100 tracking-tight">
              Get In Touch
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold leading-relaxed">
              Have questions regarding implementation, roll-out, or technical integration? Reach out to our campus support team. We are here to help.
            </p>

            <div className="space-y-4 pt-4">
              <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                <MapPin className="w-5 h-5 text-indigo-500 shrink-0" />
                <span>EduLeave Campus, Innovation Parkway, Suite 500</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                <Phone className="w-5 h-5 text-indigo-500 shrink-0" />
                <span>+1 (555) 012-9834</span>
              </div>
              <div className="flex items-center space-x-3 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                <Mail className="w-5 h-5 text-indigo-500 shrink-0" />
                <span>support@eduleave.edu</span>
              </div>
            </div>
          </div>

          {/* Form Side */}
          <div className="bg-slate-50 dark:bg-slate-800 p-8 rounded-2xl border border-slate-200/50 dark:border-slate-700/50 shadow-sm relative">
            {submitted && (
              <div className="absolute inset-0 bg-white/95 dark:bg-slate-800/95 flex flex-col items-center justify-center text-center p-6 z-10 rounded-2xl animate-fade-in">
                <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-450 rounded-full flex items-center justify-center mb-3">
                  <CheckCircle className="w-6 h-6" />
                </div>
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-100 mb-1">
                  Message Sent!
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 font-semibold max-w-xs">
                  Thank you for reaching out. A campus support member will respond shortly.
                </p>
              </div>
            )}

            <form onSubmit={handleContactSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Name</label>
                <input
                  type="text"
                  value={contactForm.name}
                  onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm font-semibold"
                  placeholder="John Doe"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Your Email</label>
                <input
                  type="email"
                  value={contactForm.email}
                  onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm font-semibold"
                  placeholder="john@example.com"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Message</label>
                <textarea
                  value={contactForm.message}
                  rows="4"
                  onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                  className="w-full px-4 py-2.5 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-slate-800 dark:text-slate-100 text-sm font-semibold resize-none"
                  placeholder="How can we help you?"
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 text-xs cursor-pointer"
              >
                <Send className="w-4 h-4" />
                <span>Send Message</span>
              </button>
            </form>
          </div>
        </div>
      </section>

      {/* Footer */}
      <Footer isDashboard={false} />
    </div>
  );
}
