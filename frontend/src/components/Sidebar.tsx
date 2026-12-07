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
    { name: 'Overview', href: '/', icon: LayoutGrid },
    { name: 'Assistant', href: '/assistant', icon: MessageSquare },
    { name: 'Finance', href: '/finance', icon: Wallet },
    { name: 'Study', href: '/study', icon: BookOpen },
    { name: 'Projects', href: '/projects', icon: FolderGit2 },
    { name: 'Tasks & Focus', href: '/productivity', icon: CheckSquare },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-40 hidden md:flex w-64 flex-col border-r border-[#e5e1d8] bg-[#faf8f4]">
      {/* Brand Header */}
      <div className="flex h-16 items-center px-5 border-b border-[#e5e1d8]/80">
        <Link href="/" className="flex items-center space-x-3 group">
          <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 text-white text-sm font-bold tracking-tight shadow-xs transition group-hover:bg-teal-700">
            L
          </div>
          <div>
            <span className="text-base font-bold tracking-tight text-stone-900 block leading-none">
              LifeOS
            </span>
            <span className="text-xs text-stone-500 font-medium">Personal Workspace</span>
          </div>
        </Link>
      </div>

      {/* Nav List */}
      <div className="flex-1 overflow-y-auto px-3.5 py-5 space-y-1">
        <div className="px-3 pb-2 text-xs font-semibold uppercase tracking-wider text-stone-400">
          Workspace
        </div>

        {navigation.map((item) => {
          const isActive = pathname === item.href;
          const Icon = item.icon;

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`flex items-center space-x-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white text-stone-900 font-semibold shadow-[0_1px_2px_rgba(28,25,23,0.06)] ring-1 ring-[#e5e1d8]'
                  : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
              }`}
            >
              <Icon className={`h-[18px] w-[18px] ${isActive ? 'text-teal-700' : 'text-stone-400'}`} />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Admin indicator if active */}
      {isAdmin && (
        <div className="mx-3.5 mb-3 rounded-xl border border-amber-200/90 bg-amber-50/80 px-3.5 py-3">
          <div className="flex items-center space-x-2 text-xs font-semibold text-amber-900">
            <Shield className="h-4 w-4 text-amber-700" />
            <span>Admin Session</span>
          </div>
          <p className="text-xs text-amber-800/85 mt-1 leading-snug">
            Full workspace controls enabled.
          </p>
        </div>
      )}

      {/* Bottom Auth / Settings Links */}
      <div className="p-3.5 border-t border-[#e5e1d8]/80 space-y-1">
        <Link
          href="/login"
          className={`flex items-center space-x-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
            pathname === '/login'
              ? 'bg-white text-stone-900 ring-1 ring-[#e5e1d8]'
              : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
          }`}
        >
          <LogIn className="h-[18px] w-[18px] text-stone-400" />
          <span>Switch Account</span>
        </Link>

        <Link
          href="/settings"
          className={`flex items-center space-x-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
            pathname === '/settings'
              ? 'bg-white text-stone-900 font-semibold shadow-[0_1px_2px_rgba(28,25,23,0.06)] ring-1 ring-[#e5e1d8]'
              : 'text-stone-600 hover:bg-stone-200/50 hover:text-stone-900'
          }`}
        >
          <Settings className={`h-[18px] w-[18px] ${pathname === '/settings' ? 'text-teal-700' : 'text-stone-400'}`} />
          <span>Settings & APIs</span>
        </Link>
      </div>
    </aside>
  );
};
