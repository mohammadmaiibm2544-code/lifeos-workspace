'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Shield, LogOut, LogIn } from 'lucide-react';
import { useAuth } from '@/lib/authContext';

interface NavbarProps {
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCommandPalette }) => {
  const { user, isAdmin, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const quickLinks = [
    { label: 'Overview', href: '/' },
    { label: 'Assistant', href: '/assistant' },
    { label: 'Finance', href: '/finance' },
    { label: 'Study', href: '/study' },
    { label: 'Projects', href: '/projects' },
    { label: 'Tasks', href: '/productivity' },
  ];

  return (
    <header className="sticky top-0 z-30 border-b border-[#e5e1d8] bg-[#f5f3ee]/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-5 md:px-9">
        {/* Search / Command trigger */}
        <div className="flex items-center space-x-3">
          <Link href="/" className="md:hidden flex h-8 w-8 items-center justify-center rounded-xl bg-stone-900 text-white text-sm font-bold">
            L
          </Link>
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center space-x-3 rounded-xl border border-[#e5e1d8] bg-white px-4 py-2 text-sm text-stone-500 transition hover:border-stone-300 hover:text-stone-800 shadow-[0_1px_2px_rgba(28,25,23,0.03)]"
          >
            <Search className="h-4 w-4 text-stone-400" />
            <span className="hidden sm:inline">Search or run command...</span>
            <span className="sm:hidden">Command...</span>
            <kbd className="hidden rounded-md border border-stone-200 bg-stone-50 px-2 py-0.5 font-mono text-xs text-stone-500 sm:inline-block">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right user actions */}
        <div className="flex items-center space-x-3.5">
          {isAdmin && (
            <div className="flex items-center space-x-1.5 rounded-lg border border-amber-300/80 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
              <Shield className="h-3.5 w-3.5 text-amber-700" />
              <span>Admin</span>
            </div>
          )}

          {user ? (
            <div className="flex items-center space-x-3">
              <div
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white ${
                  isAdmin ? 'bg-amber-700' : 'bg-teal-700'
                }`}
              >
                {user.full_name ? user.full_name[0].toUpperCase() : 'U'}
              </div>
              <div className="hidden text-left sm:block leading-tight">
                <p className="text-sm font-semibold text-stone-900">{user.full_name || 'User'}</p>
                <p className="text-xs text-stone-500">{user.email}</p>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 rounded-xl border border-[#e5e1d8] bg-white text-stone-500 hover:text-rose-600 hover:border-rose-200 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center space-x-1.5 rounded-xl bg-stone-900 px-4 py-2 text-sm font-semibold text-white hover:bg-stone-800 transition"
            >
              <LogIn className="h-4 w-4" />
              <span>Sign In</span>
            </Link>
          )}
        </div>
      </div>

      {/* Mobile horizontal nav bar */}
      <div className="flex md:hidden items-center gap-1.5 overflow-x-auto px-4 pb-2.5 text-sm">
        {quickLinks.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className={`shrink-0 rounded-lg px-3 py-1.5 font-medium transition ${
              pathname === item.href
                ? 'bg-stone-900 text-white'
                : 'text-stone-600 hover:bg-stone-200/70'
            }`}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/settings"
          className={`shrink-0 rounded-lg px-3 py-1.5 font-medium transition ${
            pathname === '/settings'
              ? 'bg-stone-900 text-white'
              : 'text-stone-600 hover:bg-stone-200/70'
          }`}
        >
          Settings
        </Link>
      </div>
    </header>
  );
};
