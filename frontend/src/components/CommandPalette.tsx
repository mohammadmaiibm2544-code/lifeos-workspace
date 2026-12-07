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
    { label: 'Overview', href: '/', icon: LayoutGrid },
    { label: 'Assistant', href: '/assistant', icon: MessageSquare },
    { label: 'Finance', href: '/finance', icon: Wallet },
    { label: 'Study', href: '/study', icon: BookOpen },
    { label: 'Projects', href: '/projects', icon: FolderGit2 },
    { label: 'Tasks & Focus', href: '/productivity', icon: CheckSquare },
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-stone-900/40 p-4 pt-20 backdrop-blur-[2px]">
      <div className="w-full max-w-2xl overflow-hidden rounded-2xl border border-[#e5e1d8] bg-white shadow-2xl">
        {/* Input Bar */}
        <div className="flex items-center border-b border-stone-200/80 px-5 py-3.5 bg-[#faf8f4]">
          <Search className="h-4 w-4 text-stone-400 mr-3 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            placeholder="Ask a question or jump to a page..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') handleRunCommand();
            }}
            className="w-full bg-transparent text-base text-stone-900 placeholder-stone-400 focus:outline-none"
          />
          {query && (
            <button
              onClick={() => handleRunCommand()}
              disabled={loading}
              className="ml-2 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-stone-800 transition disabled:opacity-50"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Run'}
            </button>
          )}
          <button onClick={onClose} className="ml-2 text-stone-400 hover:text-stone-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="max-h-[70vh] overflow-y-auto p-5 space-y-5">
          {loading && (
            <div className="flex flex-col items-center justify-center py-10 space-y-2.5">
              <Loader2 className="h-6 w-6 text-teal-700 animate-spin" />
              <p className="text-sm text-stone-500">
                Checking Finance, Study, and Calendar...
              </p>
            </div>
          )}

          {result && !loading && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-medium text-stone-400">Sources:</span>
                {result.toolsCalled?.map((tool) => (
                  <span
                    key={tool}
                    className="inline-flex items-center rounded-md bg-stone-100 px-2.5 py-0.5 font-mono text-stone-700 border border-stone-200"
                  >
                    {tool}
                  </span>
                ))}
                {result.verification?.verified && (
                  <span className="inline-flex items-center gap-1 rounded-md bg-teal-50 px-2.5 py-0.5 font-mono text-teal-800 border border-teal-200">
                    <Check className="h-3.5 w-3.5 text-teal-700" />
                    Conflict check passed ({result.verification.confidenceScore}%)
                  </span>
                )}
              </div>

              <div className="rounded-xl border border-stone-200 bg-[#faf8f4] p-4 text-sm leading-relaxed text-stone-800 whitespace-pre-wrap">
                {result.answer}
              </div>
            </div>
          )}

          {!result && !loading && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2 px-2">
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
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-sm text-stone-700 transition hover:bg-stone-100"
                    >
                      <span>{p}</span>
                      <ArrowRight className="h-4 w-4 text-stone-400 shrink-0 ml-2" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-stone-200/80 pt-4">
                <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-2.5 px-1">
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
                        className="flex items-center space-x-2.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2.5 text-left text-sm font-medium text-stone-700 hover:border-stone-300 hover:bg-stone-50 transition"
                      >
                        <Icon className="h-4 w-4 text-teal-700 shrink-0" />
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
        <div className="flex items-center justify-between border-t border-stone-200/80 bg-[#faf8f4] px-5 py-2.5 text-xs text-stone-400">
          <span>Enter to run query</span>
          <span>Esc to close</span>
        </div>
      </div>
    </div>
  );
};
