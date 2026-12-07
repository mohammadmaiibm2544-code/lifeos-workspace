'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutGrid,
  MessageSquare,
  Wallet,
  BookOpen,
  FolderGit2,
  CheckSquare,
  Settings,
  Shield,
  LogIn,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { isAdmin } = useAuth();

  const navigation = [
    { name: 'Overview', href: '/', icon: LayoutGrid, dot: 'bg-blue-400' },
    { name: 'Assistant', href: '/assistant', icon: MessageSquare, dot: 'bg-sky-400' },
    { name: 'Finance', href: '/finance', icon: Wallet, dot: 'bg-emerald-400' },
    { name: 'Study', href: '/study', icon: BookOpen, dot: 'bg-violet-400' },
    { name: 'Projects', href: '/projects', icon: FolderGit2, dot: 'bg-amber-400' },
    { name: 'Tasks & Focus', href: '/productivity', icon: CheckSquare, dot: 'bg-cyan-400' },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden md:flex w-64 flex-col bg-[#0f172a] text-slate-100 border-r border-slate-800/80">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-5 border-b border-slate-800/80">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-teal-400 text-white text-base font-bold tracking-tight shadow-md shadow-blue-900/30 transition group-hover:scale-105">
            M
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-white block leading-none">
              Meridian
            </span>
            <span className="text-xs text-slate-400 font-medium">Personal Workspace</span>
          </div>
        </Link>
      </div>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
        <div className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </div>

        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-blue-600 text-white font-semibold shadow-md shadow-blue-950/40'
                  : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
              }`}
            >
              <div className="flex items-center space-x-3">
                <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.name}</span>
              </div>
              {!isActive && <span className={`h-1.5 w-1.5 rounded-full ${item.dot} opacity-70`} />}
            </Link>
          );
        })}
      </div>

      {/* Admin indicator if active */}
      {isAdmin && (
        <div className="mx-3.5 mb-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-amber-300">
            <Shield className="h-4 w-4 text-amber-400" />
            <span>Admin Session</span>
          </div>
          <p className="text-xs text-amber-200/80 mt-1 leading-snug">
            Full workspace controls enabled.
          </p>
        </div>
      )}

      {/* Bottom Auth / Settings Links */}
      <div className="p-3.5 border-t border-slate-800/80 space-y-1">
        <Link
          href="/login"
          className={`flex items-center space-x-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
            pathname === '/login'
              ? 'bg-slate-800 text-white'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <LogIn className="h-[18px] w-[18px] text-slate-400" />
          <span>Switch Account</span>
        </Link>

        <Link
          href="/settings"
          className={`flex items-center space-x-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors ${
            pathname === '/settings'
              ? 'bg-blue-600 text-white font-semibold'
              : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
          }`}
        >
          <Settings className={`h-[18px] w-[18px] ${pathname === '/settings' ? 'text-white' : 'text-slate-400'}`} />
          <span>Settings & APIs</span>
        </Link>
      </div>
    </aside>
  );
};
