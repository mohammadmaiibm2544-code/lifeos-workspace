'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Search, Shield, LogOut, LogIn, Palette, Check } from 'lucide-react';
import { useAuth } from '@/lib/authContext';
import { useTheme, MERIDIAN_THEMES } from '@/lib/themeContext';

interface NavbarProps {
  onOpenCommandPalette: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenCommandPalette }) => {
  const { user, isAdmin, logout } = useAuth();
  const { theme, setTheme, activeTheme } = useTheme();
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setThemeMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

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
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-5 md:px-9">
        {/* Search / Command trigger */}
        <div className="flex items-center space-x-3">
          <Link
            href="/"
            className="md:hidden flex h-8 w-8 items-center justify-center rounded-xl theme-logo text-white text-sm font-bold"
          >
            M
          </Link>
          <button
            onClick={onOpenCommandPalette}
            className="flex items-center space-x-3 rounded-xl border border-slate-200 bg-slate-50/90 px-4 py-2 text-sm text-slate-500 transition hover:border-slate-300 hover:bg-white hover:text-slate-800 shadow-xs"
          >
            <Search className="h-4 w-4 text-slate-500" />
            <span className="hidden sm:inline">Search or run command...</span>
            <span className="sm:hidden">Command...</span>
            <kbd className="hidden rounded-md border border-slate-200 bg-white px-2 py-0.5 font-mono text-xs text-slate-500 sm:inline-block">
              Ctrl K
            </kbd>
          </button>
        </div>

        {/* Right user actions */}
        <div className="flex items-center space-x-3">
          {/* Quick Theme Switcher */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setThemeMenuOpen((o) => !o)}
              title="Change Colour Theme"
              className="flex items-center space-x-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-xs"
            >
              <span
                className="h-3 w-3 rounded-full"
                style={{ backgroundColor: activeTheme.swatchPrimary }}
              />
              <Palette className="h-3.5 w-3.5 text-slate-500 hidden sm:inline" />
              <span className="hidden md:inline">{activeTheme.name}</span>
            </button>

            {themeMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl z-50">
                <p className="px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Colour Theme
                </p>
                <div className="space-y-1">
                  {MERIDIAN_THEMES.map((t) => {
                    const selected = t.id === theme;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => {
                          setTheme(t.id);
                          setThemeMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between rounded-xl px-3 py-2 text-left text-sm transition ${
                          selected ? 'bg-slate-100 font-semibold text-slate-900' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex items-center space-x-2.5">
                          <div className="flex -space-x-1">
                            <span
                              className="h-4 w-4 rounded-full ring-2 ring-white"
                              style={{ backgroundColor: t.swatchSidebar }}
                            />
                            <span
                              className="h-4 w-4 rounded-full ring-2 ring-white"
                              style={{ backgroundColor: t.swatchPrimary }}
                            />
                          </div>
                          <span>{t.name}</span>
                        </div>
                        {selected && <Check className="h-4 w-4 text-slate-700" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {isAdmin && (
            <div className="hidden sm:flex items-center space-x-1.5 rounded-lg border border-amber-200 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
              <Shield className="h-3.5 w-3.5 text-amber-600" />
              <span>Admin</span>
            </div>
          )}

          {user ? (
            <div className="flex items-center space-x-2.5">
              <div
                className="flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold text-white shadow-xs theme-logo"
              >
                {user.full_name ? user.full_name[0].toUpperCase() : 'U'}
              </div>
              <div className="hidden text-left sm:block leading-tight">
                <p className="text-sm font-semibold text-slate-900">{user.full_name || 'User'}</p>
                <p className="text-xs text-slate-500">{user.email}</p>
              </div>
              <button
                onClick={handleLogout}
                title="Sign Out"
                className="p-2 rounded-xl border border-slate-200 bg-white text-slate-500 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50/50 transition"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="flex items-center space-x-1.5 rounded-xl theme-btn-primary px-4 py-2 text-sm font-semibold"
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
                ? 'theme-btn-primary'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {item.label}
          </Link>
        ))}
        <Link
          href="/settings"
          className={`shrink-0 rounded-lg px-3 py-1.5 font-medium transition ${
            pathname === '/settings'
              ? 'theme-btn-primary'
              : 'text-slate-600 hover:bg-slate-100'
          }`}
        >
          Settings
        </Link>
      </div>
    </header>
  );
};
