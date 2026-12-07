'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  Send,
  User,
  Check,
  Loader2,
  Bookmark,
  ShieldCheck,
} from 'lucide-react';
import { queryOrchestrator, getMemories } from '@/lib/api';
import { OrchestrationResponse } from '@/lib/types';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  text: string;
  timestamp: string;
  toolsCalled?: string[];
  verification?: OrchestrationResponse['verification'];
  steps?: OrchestrationResponse['steps'];
}

export default function AssistantPage() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'init-1',
      sender: 'assistant',
      text: `Hi! Ask anything about your finances, study notes, projects, or schedule. Meridian pulls data across your modules and checks for calendar or budget conflicts before answering.\n\nExamples:\n- "I have an exam Friday and ₹2,000 left for this month. Plan my week."\n- "How much did I spend this month and what is my runway?"\n- "What weak study topics should I prioritize today?"`,
      timestamp: new Date().toISOString(),
    },
  ]);

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [memories, setMemories] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchMemories = async () => {
    try {
      const data = await getMemories();
      if (data) setMemories(data);
    } catch (err) {
      console.warn('Failed loading memories');
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const handleSend = async (customPrompt?: string) => {
    const promptToSend = customPrompt || input;
    if (!promptToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      text: promptToSend,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!customPrompt) setInput('');
    setLoading(true);

    try {
      const response: OrchestrationResponse = await queryOrchestrator(promptToSend);

      const assistantMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        text: response.answer,
        timestamp: new Date().toISOString(),
        toolsCalled: response.toolsCalled,
        verification: response.verification,
        steps: response.steps,
      };

      setMessages((prev) => [...prev, assistantMsg]);
      await fetchMemories();
    } catch (err: any) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-${Date.now() + 1}`,
          sender: 'assistant',
          text: `Unable to reach the assistant backend: ${err.message || 'Connection error'}`,
          timestamp: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const samplePrompts = [
    'I have an exam Friday and ₹2,000 left for this month. Plan my week.',
    'How much did I spend this month and are there any anomalies?',
    'What should I focus on today based on weak topics and task priorities?',
    'Deconstruct my project goal into subtasks',
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-6 min-h-[calc(100vh-9rem)]">
      {/* Main Chat Area */}
      <div className="xl:col-span-3 flex flex-col studio-card overflow-hidden">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-slate-200 bg-slate-50/70 px-6 py-4">
          <div className="flex items-center space-x-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
              <MessageSquare className="h-4 w-4" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">Meridian Assistant</h2>
              <p className="text-xs text-slate-500">
                Queries Finance, Study, Projects, and Calendar with conflict verification
              </p>
            </div>
          </div>
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 border border-emerald-200">
            <ShieldCheck className="h-3.5 w-3.5" /> Conflict Check On
          </span>
        </div>

        {/* Message Log */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 bg-white">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start space-x-3 ${
                msg.sender === 'user' ? 'justify-end' : 'justify-start'
              }`}
            >
              {msg.sender === 'assistant' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-sm font-bold">
                  M
                </div>
              )}

              <div
                className={`max-w-2xl rounded-2xl p-4 text-[15px] leading-relaxed space-y-3 ${
                  msg.sender === 'user'
                    ? 'bg-blue-600 text-white rounded-tr-xs shadow-sm'
                    : 'bg-slate-50/80 text-slate-800 border border-slate-200 rounded-tl-xs'
                }`}
              >
                {msg.toolsCalled && msg.toolsCalled.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pb-2.5 border-b border-slate-200/80">
                    <span className="text-xs font-medium text-slate-400">Checked:</span>
                    {msg.toolsCalled.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-mono text-blue-700 border border-blue-200"
                      >
                        {t}
                      </span>
                    ))}

                    {msg.verification && (
                      <span className="rounded-md bg-emerald-50 px-2.5 py-0.5 text-xs font-mono font-medium text-emerald-700 border border-emerald-200 flex items-center gap-1">
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        Verified ({msg.verification.confidenceScore}%)
                      </span>
                    )}
                  </div>
                )}

                <div className="whitespace-pre-wrap">{msg.text}</div>

                <div
                  className={`text-xs tabular-nums ${
                    msg.sender === 'user' ? 'text-blue-100 text-right' : 'text-slate-400'
                  }`}
                >
                  {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>

              {msg.sender === 'user' && (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-teal-500 text-white text-xs">
                  <User className="h-4 w-4" />
                </div>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-start space-x-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 border border-blue-200 text-sm font-bold">
                M
              </div>
              <div className="rounded-2xl rounded-tl-xs border border-blue-200 bg-blue-50/40 p-4 space-y-1.5 max-w-md">
                <div className="flex items-center space-x-2 text-sm font-medium text-blue-800">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-600" />
                  <span>Gathering context across modules...</span>
                </div>
                <p className="text-xs text-slate-500">
                  Checking records and verifying schedule constraints.
                </p>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Suggested Prompts */}
        <div className="px-6 py-3 bg-slate-50/70 border-t border-slate-200 overflow-x-auto flex items-center space-x-2">
          <span className="text-xs font-medium text-slate-400 shrink-0">Prompts:</span>
          {samplePrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              disabled={loading}
              className="shrink-0 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-600 hover:border-blue-300 hover:text-blue-700 transition disabled:opacity-50"
            >
              {p.slice(0, 44)}...
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <div className="p-4 bg-white border-t border-slate-200">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center space-x-3"
          >
            <input
              type="text"
              placeholder="Ask about spending, study schedule, projects, or tasks..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:bg-white focus:border-blue-600 focus:outline-none transition disabled:opacity-50"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="flex items-center justify-center rounded-xl bg-blue-600 px-5 py-3 text-sm font-medium text-white hover:bg-blue-700 transition disabled:opacity-50 shadow-xs"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </button>
          </form>
        </div>
      </div>

      {/* Right Column */}
      <div className="space-y-5">
        <div className="studio-card p-5 space-y-3.5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Bookmark className="h-4 w-4 text-amber-500" />
              <h3 className="text-sm font-semibold text-slate-900">Saved Preferences</h3>
            </div>
            <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-mono text-slate-500">
              memory
            </span>
          </div>

          <p className="text-xs text-slate-500 leading-relaxed">
            Rules and preferences remembered across conversations.
          </p>

          <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
            {memories.map((m: any) => (
              <div
                key={m.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-blue-700 font-mono">{m.key}</span>
                  <span className="rounded bg-white px-1.5 py-0.5 text-[11px] font-mono text-slate-600 border border-slate-200">
                    {m.category}
                  </span>
                </div>
                <p className="text-xs text-slate-600 leading-snug">{m.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="studio-card p-5 space-y-3">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <h3 className="text-sm font-semibold text-slate-900">How Queries Run</h3>
          </div>

          <ol className="space-y-2 text-xs text-slate-600">
            <li className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-200">
              1. Load saved user constraints
            </li>
            <li className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-200">
              2. Query relevant module tables
            </li>
            <li className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-200">
              3. Draft combined schedule or answer
            </li>
            <li className="rounded-lg bg-emerald-50 px-3 py-2 border border-emerald-200 text-emerald-800 font-medium">
              4. Check calendar & budget conflicts
            </li>
            <li className="rounded-lg bg-slate-50 px-3 py-2 border border-slate-200">
              5. Log activity & update memory
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
}
