'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Activity,
  AlertTriangle,
  TrendingUp,
  Clock,
  BookOpen,
  Wallet,
  Flame,
  RefreshCw,
  MessageSquare,
  Check,
  ArrowUpRight,
} from 'lucide-react';
import { getDashboardData, triggerDailyInsight } from '@/lib/api';
import { IntelligenceDashboardData, EventItem } from '@/lib/types';
import { useAuth } from '@/lib/authContext';

const defaultFallbackData: IntelligenceDashboardData = {
  healthScore: 88.5,
  todayBriefing:
    'Your deep work momentum is steady with 75 minutes of focused study logged. Exam readiness sits at 78%, though Raft Consensus still needs an active recall pass before Friday. Remaining monthly budget runway is ₹2,000.',
  insights: [],
  recentEvents: [
    {
      id: 'ev-1',
      user_id: 'demo',
      module: 'finance',
      type: 'expense_logged',
      description: 'Logged ₹450 for Grocery shopping (Food)',
      timestamp: new Date().toISOString(),
    },
    {
      id: 'ev-2',
      user_id: 'demo',
      module: 'study',
      type: 'flashcards_reviewed',
      description: 'Reviewed 3 Distributed Systems flashcards with 100% recall',
      timestamp: new Date().toISOString(),
    },
    {
      id: 'ev-3',
      user_id: 'demo',
      module: 'productivity',
      type: 'pomodoro_completed',
      description: 'Completed 25-minute Pomodoro session: Raft consensus state transitions',
      timestamp: new Date().toISOString(),
    },
  ],
  riskAlerts: [
    {
      issue: 'Missed Night Review habit for 2 consecutive days',
      severity: 'low',
      remedy: 'Schedule a 9:00 PM reminder',
    },
    {
      issue: 'Higher than average spending on Education resources today',
      severity: 'medium',
      remedy: 'Pause discretionary book purchases this week',
    },
  ],
  proactiveActionItems: [
    { title: 'Complete 2 flashcard drills on Raft Consensus before 14:00', priority: 'P1', module: 'study' },
    { title: 'Keep daily spending under ₹285 to preserve month-end runway', priority: 'P2', module: 'finance' },
    { title: 'Check in on Night Journaling habit to keep your streak', priority: 'P3', module: 'productivity' },
  ],
  crossModuleStats: {
    weeklyFocusHours: 2.5,
    budgetRemainingPercentage: 62,
    examReadinessPercentage: 84,
    activeHabitStreakAvg: 6,
  },
};

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export default function IntelligenceDashboard() {
  const { user } = useAuth();
  const [data, setData] = useState<IntelligenceDashboardData>(defaultFallbackData);
  const [refreshing, setRefreshing] = useState(false);

  const fetchData = async () => {
    try {
      const res = await getDashboardData();
      if (res) setData(res);
    } catch (err) {
      console.warn('Using fallback telemetry');
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRefreshInsight = async () => {
    setRefreshing(true);
    try {
      await triggerDailyInsight();
      await fetchData();
    } catch (err) {
      console.error('Failed refreshing insight:', err);
      setRefreshing(false);
    }
  };

  const getModuleBadgeColor = (module: string) => {
    switch (module) {
      case 'finance':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200/80';
      case 'study':
        return 'bg-stone-100 text-stone-700 border-stone-200';
      case 'projects':
        return 'bg-amber-50 text-amber-800 border-amber-200/80';
      case 'productivity':
        return 'bg-teal-50 text-teal-800 border-teal-200/80';
      default:
        return 'bg-stone-100 text-stone-700 border-stone-200';
    }
  };

  const firstName = user?.full_name?.split(' ')[0] || 'there';
  const score = Math.min(100, Math.max(0, data.healthScore || 88.5));
  const circumference = 2 * Math.PI * 42;
  const strokeOffset = circumference - (score / 100) * circumference;

  return (
    <div className="space-y-7">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-[#e5e1d8]">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-stone-500">
            {new Date().toLocaleDateString('en-US', {
              weekday: 'long',
              month: 'long',
              day: 'numeric',
            })}
          </p>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-stone-900 mt-1">
            {getGreeting()}, {firstName}
          </h1>
          <p className="text-sm text-stone-500 mt-1.5">
            Daily overview across your finances, study schedule, projects, and calendar.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRefreshInsight}
            disabled={refreshing}
            className="flex items-center space-x-2 rounded-xl border border-[#e5e1d8] bg-white px-4 py-2.5 text-sm font-medium text-stone-700 hover:bg-stone-50 transition disabled:opacity-50 shadow-[0_1px_2px_rgba(28,25,23,0.03)]"
          >
            <RefreshCw className={`h-4 w-4 text-stone-500 ${refreshing ? 'animate-spin' : ''}`} />
            <span>{refreshing ? 'Updating...' : 'Refresh Briefing'}</span>
          </button>

          <Link
            href="/assistant"
            className="flex items-center space-x-2 rounded-xl bg-stone-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-stone-800 transition shadow-[0_1px_2px_rgba(28,25,23,0.1)]"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Ask Assistant</span>
          </Link>
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Link
          href="/productivity"
          className="studio-card studio-card-hover p-5 flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-stone-500">Deep Focus</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-teal-50 text-teal-700">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-stone-900 tabular-nums tracking-tight">
              {data.crossModuleStats?.weeklyFocusHours ?? 2.5}h
            </div>
            <p className="text-xs text-teal-700 font-medium mt-1.5 flex items-center gap-1">
              <TrendingUp className="h-3.5 w-3.5" /> Logged this week
            </p>
          </div>
        </Link>

        <Link
          href="/finance"
          className="studio-card studio-card-hover p-5 flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-stone-500">Budget Runway</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-stone-900 tabular-nums tracking-tight">
              {data.crossModuleStats?.budgetRemainingPercentage ?? 62}%
            </div>
            <p className="text-xs text-stone-500 mt-1.5 tabular-nums">₹2,000 remaining</p>
          </div>
        </Link>

        <Link
          href="/study"
          className="studio-card studio-card-hover p-5 flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-stone-500">Exam Readiness</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-stone-100 text-stone-700">
              <BookOpen className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-stone-900 tabular-nums tracking-tight">
              {data.crossModuleStats?.examReadinessPercentage ?? 84}%
            </div>
            <p className="text-xs text-amber-700 font-medium mt-1.5">Exam scheduled Friday</p>
          </div>
        </Link>

        <Link
          href="/productivity"
          className="studio-card studio-card-hover p-5 flex flex-col justify-between group"
        >
          <div className="flex items-center justify-between mb-4">
            <span className="text-sm font-medium text-stone-500">Habit Streaks</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <Flame className="h-4 w-4" />
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-stone-900 tabular-nums tracking-tight">
              {data.crossModuleStats?.activeHabitStreakAvg ?? 6} days
            </div>
            <p className="text-xs text-stone-500 mt-1.5">4 active habits</p>
          </div>
        </Link>
      </div>

      {/* Briefing & Score Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Daily Summary & Actions */}
        <div className="lg:col-span-2 studio-card p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-stone-100 pb-4">
            <div>
              <h2 className="text-base font-semibold text-stone-900">Daily Summary</h2>
              <p className="text-xs text-stone-500 mt-0.5">
                Cross-checked across Finance, Study, and Calendar
              </p>
            </div>
            <span className="inline-flex items-center gap-1 rounded-lg bg-teal-50 px-2.5 py-1 text-xs font-medium text-teal-800 border border-teal-200/80">
              <Check className="h-3.5 w-3.5" /> Synced
            </span>
          </div>

          <div className="border-l-4 border-teal-700 bg-[#faf8f4] pl-4 pr-4 py-3.5 rounded-r-xl text-[15px] text-stone-700 leading-relaxed">
            {data.todayBriefing}
          </div>

          {/* Priority Actions */}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-3">
              Recommended Actions Today
            </p>
            <div className="divide-y divide-stone-100 border border-[#e5e1d8] rounded-xl overflow-hidden bg-white">
              {data.proactiveActionItems?.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between px-4 py-3 text-sm hover:bg-[#faf8f4] transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <span
                      className={`h-2.5 w-2.5 rounded-full shrink-0 ${
                        item.priority === 'P1'
                          ? 'bg-rose-600'
                          : item.priority === 'P2'
                          ? 'bg-amber-600'
                          : 'bg-teal-700'
                      }`}
                    />
                    <span className="font-medium text-stone-800">{item.title}</span>
                  </div>
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-xs font-mono border shrink-0 ml-3 ${getModuleBadgeColor(
                      item.module
                    )}`}
                  >
                    {item.module}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Score & Alerts */}
        <div className="space-y-6">
          <div className="studio-card p-6 flex flex-col items-center text-center">
            <div className="flex items-center space-x-2 text-sm font-semibold text-stone-800 mb-4 self-start">
              <Activity className="h-4 w-4 text-teal-700" />
              <span>Consistency Index</span>
            </div>

            <div className="relative h-32 w-32 flex items-center justify-center my-1">
              <svg className="h-32 w-32 -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#ebe7de"
                  strokeWidth="7"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  fill="none"
                  stroke="#0f766e"
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-bold text-stone-900 tabular-nums">
                  {data.healthScore}
                </span>
                <span className="text-xs text-stone-400">out of 100</span>
              </div>
            </div>

            <p className="text-sm text-stone-500 mt-3 leading-relaxed">
              Combined pace across budget, study, and daily habits.
            </p>
          </div>

          <div className="studio-card p-6 space-y-3.5">
            <div className="flex items-center space-x-2 text-sm font-semibold text-stone-800">
              <AlertTriangle className="h-4 w-4 text-amber-600" />
              <span>Needs Attention</span>
            </div>

            <div className="space-y-2.5">
              {data.riskAlerts?.map((risk, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#e5e1d8] bg-[#faf8f4] p-3.5 text-sm space-y-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <span className="font-medium text-stone-800 leading-snug">{risk.issue}</span>
                    <span
                      className={`text-xs font-mono uppercase rounded-md px-2 py-0.5 shrink-0 font-medium ${
                        risk.severity === 'high'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : risk.severity === 'medium'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-stone-100 text-stone-600 border border-stone-200'
                      }`}
                    >
                      {risk.severity}
                    </span>
                  </div>
                  <p className="text-xs text-stone-500">Suggested: {risk.remedy}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Activity Feed */}
      <div className="studio-card p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-stone-100 pb-3.5">
          <div className="flex items-center space-x-2.5">
            <h3 className="text-base font-semibold text-stone-900">Recent Activity</h3>
            <span className="rounded-md bg-stone-100 px-2 py-0.5 text-xs text-stone-500 font-mono">
              events
            </span>
          </div>
          <Link
            href="/assistant"
            className="text-sm font-medium text-teal-700 hover:underline flex items-center gap-1"
          >
            Query history <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="divide-y divide-stone-100 max-h-80 overflow-y-auto">
          {data.recentEvents && data.recentEvents.length > 0 ? (
            data.recentEvents.map((ev: EventItem) => (
              <div
                key={ev.id}
                className="flex items-start justify-between py-3 text-sm"
              >
                <div className="flex items-start space-x-3">
                  <span
                    className={`mt-0.5 rounded-md px-2.5 py-0.5 text-xs font-mono uppercase border ${getModuleBadgeColor(
                      ev.module
                    )}`}
                  >
                    {ev.module}
                  </span>
                  <div>
                    <p className="font-medium text-stone-800">{ev.description}</p>
                    <p className="text-xs text-stone-400 font-mono mt-0.5">{ev.type}</p>
                  </div>
                </div>

                <span className="text-xs text-stone-400 whitespace-nowrap ml-4 tabular-nums">
                  {new Date(ev.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
            ))
          ) : (
            <p className="text-sm text-stone-400 text-center py-6">No recent activity yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
