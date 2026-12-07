'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Lock,
  Mail,
  User,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Shield,
  Eye,
  EyeOff,
  Wallet,
  BookOpen,
  FolderGit2,
  CheckSquare,
  CheckCircle2,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, register, loginAsAdmin, loginDemo } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setInfoMsg(null);
    setLoading(true);

    try {
      if (mode === 'login') {
        const res = await login(email, password);
        if (res.success) {
          router.push('/');
        } else {
          setError(res.error || 'Invalid credentials');
        }
      } else {
        const res = await register(email, password, fullName);
        if (res.success) {
          router.push('/');
        } else {
          setError(res.error || 'Registration failed');
        }
      }
    } catch (err: any) {
      setError(err.message || 'Authentication error');
    } finally {
      setLoading(false);
    }
  };

  const handleAdminQuickLogin = () => {
    loginAsAdmin();
    router.push('/');
  };

  const handleDemoQuickLogin = () => {
    loginDemo();
    router.push('/');
  };

  const highlights = [
    {
      icon: Wallet,
      color: 'bg-emerald-500/20 text-emerald-300',
      title: 'Finance & Cashflow',
      desc: 'Track expenses, monthly run rate, and spending outliers.',
    },
    {
      icon: BookOpen,
      color: 'bg-violet-500/20 text-violet-300',
      title: 'Study & Active Recall',
      desc: 'Convert PDFs & notes into spaced flashcards and quizzes.',
    },
    {
      icon: FolderGit2,
      color: 'bg-amber-500/20 text-amber-300',
      title: 'Projects & Milestones',
      desc: 'Sync repositories, break down goals, and track velocity.',
    },
    {
      icon: CheckSquare,
      color: 'bg-sky-500/20 text-sky-300',
      title: 'Tasks, Habits & Focus',
      desc: 'Built-in Pomodoro focus timer, streaks, and schedule check.',
    },
  ];

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-12 bg-[#f4f7fb]">
      {/* Left Brand & Showcase Panel */}
      <div className="lg:col-span-5 bg-gradient-to-br from-[#0f172a] via-[#172554] to-[#0f766e] text-white p-8 md:p-12 flex flex-col justify-between relative overflow-hidden">
        {/* Subtle decorative circles */}
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl" />

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 text-white text-lg font-bold shadow-lg shadow-blue-950/40">
              M
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight block leading-none">Meridian</span>
              <span className="text-xs text-blue-200/80">Personal Workspace</span>
            </div>
          </div>

          {user && (
            <Link
              href="/"
              className="inline-flex items-center space-x-1.5 rounded-lg bg-white/10 px-3 py-1.5 text-xs font-medium text-white hover:bg-white/20 transition"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Workspace</span>
            </Link>
          )}
        </div>

        <div className="relative z-10 my-10 space-y-6">
          <div className="space-y-3">
            <span className="inline-flex items-center rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-teal-200 border border-white/15">
              All-in-One Productivity Suite
            </span>
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">
              Plan your week, money, and study in one calm place.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed max-w-md">
              Meridian connects your daily budget, exam prep, GitHub milestones, and calendar so nothing slips through the cracks.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5 pt-2">
            {highlights.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start space-x-3 rounded-xl bg-white/5 border border-white/10 p-3.5 backdrop-blur-xs"
                >
                  <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${item.color}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{item.title}</p>
                    <p className="text-xs text-slate-300/90 mt-0.5 leading-snug">{item.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between text-xs text-slate-300/80 border-t border-white/10 pt-5">
          <span>Meridian Workspace v1.0</span>
          <span>Local + Cloud Ready</span>
        </div>
      </div>

      {/* Right Authentication Form Panel */}
      <div className="lg:col-span-7 flex flex-col justify-center items-center p-6 md:p-12">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight text-slate-900">
              {mode === 'login' ? 'Welcome back' : 'Create your account'}
            </h1>
            <p className="text-sm text-slate-500">
              {mode === 'login'
                ? 'Sign in to access your Meridian workspace.'
                : 'Set up a new local profile in seconds.'}
            </p>
          </div>

          <div className="studio-card p-6 md:p-8 space-y-5">
            {/* Mode Switcher */}
            <div className="grid grid-cols-2 rounded-xl bg-slate-100 p-1 text-sm font-medium text-slate-600">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setError(null);
                  setInfoMsg(null);
                }}
                className={`py-2 rounded-lg transition ${
                  mode === 'login' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('register');
                  setError(null);
                  setInfoMsg(null);
                }}
                className={`py-2 rounded-lg transition ${
                  mode === 'register' ? 'bg-white text-slate-900 shadow-xs font-semibold' : 'hover:text-slate-900'
                }`}
              >
                Create Account
              </button>
            </div>

            {error && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800 flex items-center space-x-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{error}</span>
              </div>
            )}

            {infoMsg && (
              <div className="rounded-xl border border-blue-200 bg-blue-50 p-3.5 text-sm text-blue-900 flex items-center space-x-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" />
                <span>{infoMsg}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              {mode === 'register' && (
                <div>
                  <label className="text-slate-700 font-medium block mb-1.5">Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      required
                      placeholder="Moin Sheikh"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-slate-700 font-medium block mb-1.5">
                  {mode === 'login' ? 'Email or Username' : 'Email Address'}
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={mode === 'login' ? 'text' : 'email'}
                    required
                    placeholder={mode === 'login' ? 'moin@meridian.app or Moin Sheikh' : 'name@example.com'}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 pl-10 pr-3.5 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-slate-700 font-medium">Password</label>
                  {mode === 'login' && (
                    <button
                      type="button"
                      onClick={() =>
                        setInfoMsg('Admin: moin@meridian.app / Moin@123 · Demo: alex@meridian.app / user123')
                      }
                      className="text-xs font-medium text-blue-600 hover:underline"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 pl-10 pr-10 py-2.5 text-slate-900 focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    className="absolute right-3.5 top-3 text-slate-400 hover:text-slate-700"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {mode === 'login' && (
                <label className="flex items-center space-x-2 text-xs text-slate-600 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-600"
                  />
                  <span>Keep me signed in on this browser</span>
                </label>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-xl bg-blue-600 py-3 text-sm font-semibold text-white hover:bg-blue-700 transition shadow-md shadow-blue-600/20 disabled:opacity-50 flex items-center justify-center space-x-2"
              >
                <span>{mode === 'login' ? 'Sign In to Meridian' : 'Create Account'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Access */}
            <div className="space-y-3 pt-3 border-t border-slate-100">
              <p className="text-xs font-medium text-slate-400 text-center">
                Quick Access
              </p>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleAdminQuickLogin}
                  className="flex items-center justify-center space-x-2 rounded-xl border border-amber-200 bg-amber-50 py-2.5 px-3 text-sm font-semibold text-amber-900 hover:bg-amber-100/80 transition"
                >
                  <Shield className="h-4 w-4 text-amber-600" />
                  <span>Moin Sheikh</span>
                </button>

                <button
                  type="button"
                  onClick={handleDemoQuickLogin}
                  className="flex items-center justify-center space-x-2 rounded-xl border border-blue-200 bg-blue-50/70 py-2.5 px-3 text-sm font-semibold text-blue-900 hover:bg-blue-100/70 transition"
                >
                  <User className="h-4 w-4 text-blue-600" />
                  <span>Demo User</span>
                </button>
              </div>
            </div>
          </div>

          {/* Credentials Reference */}
          <div className="studio-card p-4 text-sm space-y-2">
            <p className="font-semibold text-slate-800 text-xs uppercase tracking-wider">
              System Credentials
            </p>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl border border-amber-200/70 bg-amber-50/50 p-3 space-y-0.5">
                <p className="font-semibold text-amber-900">Admin (Moin Sheikh)</p>
                <p className="text-slate-700 font-mono">moin@meridian.app</p>
                <p className="text-slate-500 font-mono">Moin@123</p>
              </div>

              <div className="rounded-xl border border-blue-200/70 bg-blue-50/40 p-3 space-y-0.5">
                <p className="font-semibold text-blue-900">Demo User</p>
                <p className="text-slate-700 font-mono">alex@meridian.app</p>
                <p className="text-slate-500 font-mono">user123</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
