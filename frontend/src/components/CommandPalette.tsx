'use client';

import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import {
  Search,
  X,
  ArrowRight,
  Check,
  Loader2,
  Wallet,
  BookOpen,
  FolderGit2,
  CheckSquare,
  LayoutGrid,
  MessageSquare,
} from 'lucide-react';
import { queryOrchestrator } from '@/lib/api';
import { OrchestrationResponse } from '@/lib/types';

interface CommandPaletteProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({ isOpen, onClose }) => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<OrchestrationResponse | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
    } else {
      setQuery('');
      setResult(null);
    }
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const handleRunCommand = async (commandText?: string) => {
    const textToRun = commandText || query;
    if (!textToRun.trim()) return;

    setLoading(true);
    setResult(null);

    try {
      const data = await queryOrchestrator(textToRun);
      setResult(data);
    } catch (err: any) {
      console.error('Command Palette query failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    'I have an exam Friday and ₹2,000 left for this month. Plan my week.',
    'How much did I spend this month and are there any anomalies?',
    'What are my weakest study topics that I should review today?',
    'Deconstruct goal: Build Stripe payment integration in Go',
    'Prioritize today\'s productivity tasks',
  ];

  const quickNav = [
    { label: 'Overview', href: '/', icon: LayoutGrid, color: 'text-blue-600' },
    { label: 'Assistant', href: '/assistant', icon: MessageSquare, color: 'text-sky-600' },
    { label: 'Finance', href: '/finance', icon: Wallet, color: 'text-emerald-600' },
    { label: 'Study', href: '/study', icon: BookOpen, color: 'text-violet-600' },
    { label: 'Projects', href: '/projects', icon: FolderGit2, color: 'text-amber-600' },
    { label: 'Tasks & Focus', href: '/productivity', icon: CheckSquare, color: 'text-cyan-600' },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/45 p-4 pt-20 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
        {/* Input Bar */}
        <div className="flex items-center border-b border-slate-200/80 px-5 py-3.5 bg-slate-50/70">
          <Search className="h-4 w-4 text-blue-600 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Ask Meridian or jump to any module..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRunCommand();
            }}
            className="w-full bg-transparent text-base text-slate-900 placeholder-slate-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => handleRunCommand()}
              disabled={loading}
              className="ml-2 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700 transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Run'}
            </button>
          )}
          <button onClick={onClose} className="ml-2 text-slate-400 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[70vh] overflow-y-auto p-5 space-y-5">
          {loading && (
            <div className="flex flex-col items-center justify-center py-10 space-y-2.5">
              <Loader2 className="h-6 w-6 text-blue-600 animate-spin" />
              <p className="text-sm text-slate-500">
                Checking Finance, Study, and Calendar...
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-slate-400">Sources:</span>
                {result.toolsCalled?.map((tool) => (
                  <span
                    key={tool}
                    className="inline-flex items-center rounded-md bg-blue-50 px-2.5 py-0.5 font-mono text-blue-700 border border-blue-200"
                  >
                    {tool}
                  </span>
                ))}
                {result.verification?.verified && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2.5 py-0.5 font-mono text-emerald-700 border border-emerald-200">
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    Conflict check passed ({result.verification.confidenceScore}%)
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 text-sm leading-relaxed text-slate-800 whitespace-pre-wrap">
                {result.answer}
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2 px-2">
                  Suggested Prompts
                </p>
                <div className="space-y-1">
                  {samplePrompts.map((p, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setQuery(p);
                        handleRunCommand(p);
                      }}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-slate-700 transition hover:bg-blue-50/80 hover:text-blue-800"
                    >
                      <span>{p}</span>
                      <ArrowRight className="h-4 w-4 text-slate-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5 px-1">
                  Go to
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {quickNav.map((nav, idx) => {
                    const Icon = nav.icon;
                    return (
                      <button
                        key={idx}
                        onClick={() => {
                          onClose();
                          router.push(nav.href);
                        }}
                        className="flex items-center space-x-2.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-left text-sm font-medium text-slate-700 hover:border-blue-300 hover:bg-blue-50/40 transition"
                      >
                        <Icon className={`h-4 w-4 shrink-0 ${nav.color}`} />
                        <span className="truncate">{nav.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50 px-5 py-2.5 text-xs text-slate-400">
          <span>Meridian Command Palette</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
