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
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export default function LoginPage() {
  const router = useRouter();
  const { user, login, register, loginAsAdmin, loginDemo } = useAuth();

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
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

  return (
    <div className="min-h-screen flex flex-col justify-between bg-[#f5f3ee] p-6 md:p-8">
      <div className="max-w-5xl w-full mx-auto flex items-center justify-between">
        {user ? (
          <Link
            href="/"
            className="inline-flex items-center space-x-2 text-sm font-medium text-stone-600 hover:text-stone-900 transition"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Workspace</span>
          </Link>
        ) : (
          <div className="text-sm font-medium text-stone-500">Sign in required</div>
        )}
        <div className="flex items-center space-x-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-stone-900 text-white text-xs font-bold">
            L
          </div>
          <span className="text-sm font-semibold text-stone-900">LifeOS</span>
        </div>
      </div>

      <div className="w-full max-w-md mx-auto my-8 space-y-6">
        <div className="space-y-1.5">
          <h1 className="text-3xl font-bold tracking-tight text-stone-900">
            {mode === 'login' ? 'Sign in to LifeOS' : 'Create your account'}
          </h1>
          <p className="text-sm text-stone-500">
            Personal workspace for finances, study notes, projects, and schedule.
          </p>
        </div>

        {/* Auth Card */}
        <div className="studio-card p-6 md:p-8 space-y-5">
          {/* Tab Toggle */}
          <div className="grid grid-cols-2 rounded-xl bg-stone-100 p-1 text-sm font-medium text-stone-600">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError(null);
              }}
              className={`py-2 rounded-lg transition ${
                mode === 'login' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'hover:text-stone-900'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError(null);
              }}
              className={`py-2 rounded-lg transition ${
                mode === 'register' ? 'bg-white text-stone-900 shadow-xs font-semibold' : 'hover:text-stone-900'
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800 flex items-center space-x-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 text-sm">
            {mode === 'register' && (
              <div>
                <label className="text-stone-700 font-medium block mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                  <input
                    type="text"
                    required
                    placeholder="Moin Sheikh"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full rounded-xl border border-[#e5e1d8] pl-10 pr-3.5 py-2.5 text-stone-900 focus:outline-none focus:border-teal-700"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="text-stone-700 font-medium block mb-1.5">
                {mode === 'login' ? 'Email or Username' : 'Email Address'}
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                <input
                  type={mode === 'login' ? 'text' : 'email'}
                  required
                  placeholder={mode === 'login' ? 'moin@lifeos.ai or Moin Sheikh' : 'name@example.com'}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#e5e1d8] pl-10 pr-3.5 py-2.5 text-stone-900 focus:outline-none focus:border-teal-700"
                />
              </div>
            </div>

            <div>
              <label className="text-stone-700 font-medium block mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-3 h-4 w-4 text-stone-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-[#e5e1d8] pl-10 pr-10 py-2.5 text-stone-900 focus:outline-none focus:border-teal-700"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-3 text-stone-400 hover:text-stone-700"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-stone-900 py-3 text-sm font-semibold text-white hover:bg-stone-800 transition disabled:opacity-50 flex items-center justify-center space-x-2"
            >
              <span>{mode === 'login' ? 'Sign In' : 'Create Account'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>

          {/* Quick Access Buttons */}
          <div className="space-y-3 pt-3 border-t border-stone-100">
            <p className="text-xs font-medium text-stone-400 text-center">
              Quick Access
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleAdminQuickLogin}
                className="flex items-center justify-center space-x-2 rounded-xl border border-amber-200 bg-amber-50/80 py-2.5 px-3 text-sm font-semibold text-amber-900 hover:bg-amber-100/80 transition"
              >
                <Shield className="h-4 w-4 text-amber-700" />
                <span>Moin Sheikh</span>
              </button>

              <button
                type="button"
                onClick={handleDemoQuickLogin}
                className="flex items-center justify-center space-x-2 rounded-xl border border-[#e5e1d8] bg-[#faf8f4] py-2.5 px-3 text-sm font-semibold text-stone-800 hover:bg-stone-100 transition"
              >
                <User className="h-4 w-4 text-teal-700" />
                <span>Demo User</span>
              </button>
            </div>
          </div>
        </div>

        {/* Credentials Reference */}
        <div className="studio-card p-5 text-sm space-y-2.5">
          <p className="font-semibold text-stone-800">Account Credentials</p>
          <div className="grid grid-cols-2 gap-2.5 text-xs">
            <div className="rounded-xl border border-[#e5e1d8] bg-[#faf8f4] p-3 space-y-1">
              <p className="font-semibold text-amber-800">Admin (Moin Sheikh)</p>
              <p className="text-stone-600 font-mono">moin@lifeos.ai</p>
              <p className="text-stone-500 font-mono">Moin@123</p>
            </div>

            <div className="rounded-xl border border-[#e5e1d8] bg-[#faf8f4] p-3 space-y-1">
              <p className="font-semibold text-teal-800">Demo User</p>
              <p className="text-stone-600 font-mono">alex.lifeos@example.com</p>
              <p className="text-stone-500 font-mono">user123</p>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center text-xs text-stone-400">
        LifeOS Workspace
      </div>
    </div>
  );
}
