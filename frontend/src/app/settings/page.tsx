'use client';

import React, { useState, useEffect } from 'react';
import {
  Database,
  Cpu,
  Save,
  CheckCircle2,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { getHealthStatus } from '@/lib/api';

interface IntegrationStatus {
  gemini: boolean;
  groq: boolean;
  supabase: boolean;
  github: boolean;
  googleCalendar: boolean;
}

export default function SettingsPage() {
  const [provider, setProvider] = useState<'gemini' | 'groq'>('gemini');
  const [geminiKey, setGeminiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [supabaseUrl, setSupabaseUrl] = useState('');
  const [supabaseAnon, setSupabaseAnon] = useState('');
  const [saved, setSaved] = useState(false);
  const [status, setStatus] = useState<IntegrationStatus | null>(null);

  useEffect(() => {
    getHealthStatus()
      .then((res) => {
        if (res?.integrations) setStatus(res.integrations);
      })
      .catch(() => {
        setStatus(null);
      });
  }, []);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3500);
  };

  const integrationItems = [
    {
      name: 'Google Gemini API',
      envKey: 'GEMINI_API_KEY',
      required: 'Primary AI',
      connected: status?.gemini ?? false,
    },
    {
      name: 'Supabase (DB & Storage)',
      envKey: 'SUPABASE_URL + ANON_KEY',
      required: 'Cloud Persistence',
      connected: status?.supabase ?? false,
    },
    {
      name: 'Groq API',
      envKey: 'GROQ_API_KEY',
      required: 'Optional Fallback',
      connected: status?.groq ?? false,
    },
    {
      name: 'GitHub Token',
      envKey: 'GITHUB_ACCESS_TOKEN',
      required: 'Optional Sync',
      connected: status?.github ?? false,
    },
    {
      name: 'Google Calendar OAuth',
      envKey: 'GOOGLE_CALENDAR_CLIENT_ID / SECRET',
      required: 'Optional Sync',
      connected: status?.googleCalendar ?? false,
    },
  ];

  const remainingCount = integrationItems.filter((i) => !i.connected).length;

  return (
    <div className="space-y-7 max-w-4xl mx-auto">
      {/* Header */}
      <div className="pb-4 border-b border-[#e5e1d8]">
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900">
          Settings & Integrations
        </h1>
        <p className="text-sm text-stone-500 mt-1.5">
          Configure model providers, database connections, and review backend API readiness.
        </p>
      </div>

      {/* Live API Readiness Checklist */}
      <div className="studio-card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
          <div>
            <h3 className="text-base font-semibold text-stone-900">Backend API Configuration Status</h3>
            <p className="text-xs text-stone-500 mt-0.5">
              Add keys inside <code className="bg-stone-100 px-1.5 py-0.5 rounded font-mono text-stone-700">backend/.env</code> and restart the backend server.
            </p>
          </div>
          <span className="rounded-lg bg-amber-50 px-3 py-1 text-xs font-medium text-amber-800 border border-amber-200/80 tabular-nums">
            {status ? `${remainingCount} remaining` : 'Checking backend...'}
          </span>
        </div>

        <div className="divide-y divide-stone-100">
          {integrationItems.map((item) => (
            <div key={item.name} className="flex items-center justify-between py-3 text-sm">
              <div>
                <p className="font-medium text-stone-800">{item.name}</p>
                <p className="text-xs text-stone-400 font-mono">
                  {item.envKey} · {item.required}
                </p>
              </div>
              {item.connected ? (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800 border border-emerald-200">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Configured
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 rounded-lg bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-600 border border-stone-200">
                  <AlertCircle className="h-3.5 w-3.5 text-amber-600" /> Not Set
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Model Provider Selection */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
            <div className="flex items-center space-x-2">
              <Cpu className="h-4 w-4 text-teal-700" />
              <h3 className="text-base font-semibold text-stone-900">AI Model Provider</h3>
            </div>
            <span className="rounded-md bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600 font-medium">
              Free-tier compatible
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
            <div
              onClick={() => setProvider('gemini')}
              className={`rounded-xl p-4 border cursor-pointer transition ${
                provider === 'gemini'
                  ? 'border-teal-700 bg-teal-50/40'
                  : 'border-[#e5e1d8] bg-[#faf8f4] hover:border-stone-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold text-stone-900">Google Gemini 2.0 Flash</span>
                {provider === 'gemini' && <CheckCircle2 className="h-4 w-4 text-teal-700" />}
              </div>
              <p className="text-xs text-stone-500 leading-relaxed">
                Primary provider for tool calling, study summaries, and scheduling.
              </p>
            </div>

            <div
              onClick={() => setProvider('groq')}
              className={`rounded-xl p-4 border cursor-pointer transition ${
                provider === 'groq'
                  ? 'border-teal-700 bg-teal-50/40'
                  : 'border-[#e5e1d8] bg-[#faf8f4] hover:border-stone-300'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className="text-sm font-semibold text-stone-900">Groq (Llama 3.3 70B)</span>
                {provider === 'groq' && <CheckCircle2 className="h-4 w-4 text-teal-700" />}
              </div>
              <p className="text-xs text-stone-500 leading-relaxed">
                Automatic fallback when Gemini free-tier rate limits are reached.
              </p>
            </div>
          </div>

          <div className="space-y-3.5 pt-2 text-sm">
            <div>
              <label className="text-stone-700 font-medium block mb-1.5">
                Google Gemini API Key
              </label>
              <input
                type="password"
                placeholder="AIzaSy..."
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                className="w-full rounded-xl border border-[#e5e1d8] p-3 text-stone-900 focus:outline-none focus:border-teal-700"
              />
              <p className="text-xs text-stone-400 mt-1.5 flex items-center gap-1">
                Get a free key from Google AI Studio
                <a
                  href="https://aistudio.google.com/"
                  target="_blank"
                  rel="noreferrer"
                  className="text-teal-700 underline inline-flex items-center"
                >
                  <ExternalLink className="h-3.5 w-3.5 ml-0.5" />
                </a>
              </p>
            </div>

            <div>
              <label className="text-stone-700 font-medium block mb-1.5">
                Groq API Key (Optional Fallback)
              </label>
              <input
                type="password"
                placeholder="gsk_..."
                value={groqKey}
                onChange={(e) => setGroqKey(e.target.value)}
                className="w-full rounded-xl border border-[#e5e1d8] p-3 text-stone-900 focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>
        </div>

        {/* Database Configuration */}
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
            <div className="flex items-center space-x-2">
              <Database className="h-4 w-4 text-emerald-700" />
              <h3 className="text-base font-semibold text-stone-900">Supabase Database & Storage</h3>
            </div>
            <span className="rounded-md bg-stone-100 px-2.5 py-0.5 text-xs text-stone-600 font-medium">
              500MB free tier
            </span>
          </div>

          <div className="space-y-3.5 text-sm">
            <div>
              <label className="text-stone-700 font-medium block mb-1.5">Supabase Project URL</label>
              <input
                type="text"
                placeholder="https://xyzcompany.supabase.co"
                value={supabaseUrl}
                onChange={(e) => setSupabaseUrl(e.target.value)}
                className="w-full rounded-xl border border-[#e5e1d8] p-3 text-stone-900 focus:outline-none focus:border-teal-700"
              />
            </div>
            <div>
              <label className="text-stone-700 font-medium block mb-1.5">Supabase Anon Key</label>
              <input
                type="password"
                placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6..."
                value={supabaseAnon}
                onChange={(e) => setSupabaseAnon(e.target.value)}
                className="w-full rounded-xl border border-[#e5e1d8] p-3 text-stone-900 focus:outline-none focus:border-teal-700"
              />
            </div>
          </div>
        </div>

        {/* Save Footer */}
        <div className="flex items-center justify-between pt-1">
          {saved ? (
            <span className="text-sm text-teal-700 font-medium flex items-center gap-1.5">
              <CheckCircle2 className="h-4 w-4" /> Preferences saved for current session.
            </span>
          ) : (
            <span className="text-xs text-stone-400">
              For persistent backend keys, update <code className="font-mono">backend/.env</code>.
            </span>
          )}

          <button
            type="submit"
            className="flex items-center space-x-2 rounded-xl bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-800 transition"
          >
            <Save className="h-4 w-4" />
            <span>Save Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
}
