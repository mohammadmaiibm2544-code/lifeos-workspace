'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import '@/styles/globals.css';
import { AuthProvider, useAuth } from '@/lib/authContext';
import { ThemeProvider } from '@/lib/themeContext';
import { Sidebar } from '@/components/Sidebar';
import { Navbar } from '@/components/Navbar';
import { CommandPalette } from '@/components/CommandPalette';

function AppShell({
  children,
  onOpenCommandPalette,
}: {
  children: React.ReactNode;
  onOpenCommandPalette: () => void;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, loading } = useAuth();
  const isAuthRoute = pathname === '/login';

  useEffect(() => {
    if (!loading && !user && !isAuthRoute) {
      router.replace('/login');
    }
  }, [loading, user, isAuthRoute, router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm font-medium text-slate-500">
        Loading Meridian...
      </div>
    );
  }

  if (!user && !isAuthRoute) {
    return (
      <div className="min-h-screen flex items-center justify-center text-sm font-medium text-slate-500">
        Redirecting to sign in...
      </div>
    );
  }

  if (isAuthRoute) {
    return <main className="min-h-screen">{children}</main>;
  }

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex flex-1 flex-col md:pl-64">
        <Navbar onOpenCommandPalette={onOpenCommandPalette} />
        <main className="flex-1 px-5 py-6 md:px-9 md:py-8 max-w-6xl w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setCommandPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <html lang="en" data-theme="ocean">
      <head>
        <title>Meridian — Personal Workspace</title>
        <meta
          name="description"
          content="Meridian personal workspace unifying finances, study & active recall, projects, tasks, and calendar."
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="text-slate-900 min-h-screen antialiased selection:bg-blue-600 selection:text-white">
        <ThemeProvider>
          <AuthProvider>
            <AppShell onOpenCommandPalette={() => setCommandPaletteOpen(true)}>
              {children}
            </AppShell>

            <CommandPalette
              isOpen={commandPaletteOpen}
              onClose={() => setCommandPaletteOpen(false)}
            />
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
