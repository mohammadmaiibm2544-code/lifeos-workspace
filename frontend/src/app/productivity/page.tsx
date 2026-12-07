'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  CheckSquare,
  Flame,
  Clock,
  Calendar as CalendarIcon,
  Play,
  Pause,
  RotateCcw,
  Plus,
  CheckCircle2,
  Circle,
  ArrowUpDown,
} from 'lucide-react';
import {
  getProductivityOverview,
  getTasks,
  createTask,
  toggleTaskComplete,
  prioritizeTasksWithAI,
  getHabits,
  createHabit,
  checkinHabit,
  logPomodoroSession,
  getCalendarEvents,
  createCalendarEvent,
} from '@/lib/api';
import {
  ProductivityOverview,
  Task,
  Habit,
  CalendarEvent,
} from '@/lib/types';

export default function ProductivityPage() {
  const [overview, setOverview] = useState<ProductivityOverview | null>(null);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [events, setEvents] = useState<CalendarEvent[]>([]);

  const [pomoSeconds, setPomoSeconds] = useState(25 * 60);
  const [pomoIsRunning, setPomoIsRunning] = useState(false);
  const [pomoActivity, setPomoActivity] = useState('Deep Work & Focus');
  const pomoTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [showNewTask, setShowNewTask] = useState(false);
  const [showNewHabit, setShowNewHabit] = useState(false);
  const [showNewEvent, setShowNewEvent] = useState(false);

  const [taskTitle, setTaskTitle] = useState('');
  const [taskPriority, setTaskPriority] = useState<'P1' | 'P2' | 'P3' | 'P4'>('P2');
  const [taskMinutes, setTaskMinutes] = useState('30');

  const [habitName, setHabitName] = useState('');
  const [habitCategory, setHabitCategory] = useState('Health');

  const [eventTitle, setEventTitle] = useState('');
  const [eventStart, setEventStart] = useState('');
  const [eventEnd, setEventEnd] = useState('');

  const fetchData = async () => {
    try {
      const [ov, t, h, e] = await Promise.all([
        getProductivityOverview(),
        getTasks(),
        getHabits(),
        getCalendarEvents(),
      ]);
      if (ov) setOverview(ov);
      if (t) setTasks(t);
      if (h) setHabits(h);
      if (e) setEvents(e);
    } catch (err) {
      console.warn('Failed loading productivity data');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (pomoIsRunning) {
      pomoTimerRef.current = setInterval(() => {
        setPomoSeconds((prev) => {
          if (prev <= 1) {
            clearInterval(pomoTimerRef.current as NodeJS.Timeout);
            setPomoIsRunning(false);
            handlePomodoroComplete();
            return 25 * 60;
          }
          return prev - 1;
        });
      }, 1000);
    } else if (pomoTimerRef.current) {
      clearInterval(pomoTimerRef.current);
    }
    return () => {
      if (pomoTimerRef.current) clearInterval(pomoTimerRef.current);
    };
  }, [pomoIsRunning]);

  const handlePomodoroComplete = async () => {
    try {
      await logPomodoroSession({
        duration_minutes: 25,
        activity_type: pomoActivity,
      });
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleTask = async (id: string) => {
    try {
      await toggleTaskComplete(id);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handlePrioritizeAI = async () => {
    try {
      await prioritizeTasksWithAI();
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleHabitCheckin = async (id: string) => {
    try {
      await checkinHabit(id);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;
    try {
      await createTask({
        title: taskTitle,
        priority: taskPriority,
        estimated_minutes: parseInt(taskMinutes),
        ai_priority_score: 50,
      });
      setTaskTitle('');
      setShowNewTask(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateHabit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!habitName.trim()) return;
    try {
      await createHabit({
        name: habitName,
        category: habitCategory,
        frequency: 'daily',
        target_days: 7,
      });
      setHabitName('');
      setShowNewHabit(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventTitle.trim() || !eventStart || !eventEnd) return;
    try {
      await createCalendarEvent({
        title: eventTitle,
        start_time: eventStart,
        end_time: eventEnd,
        is_all_day: false,
        source: 'local',
      });
      setEventTitle('');
      setShowNewEvent(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
            Tasks, Habits & Focus
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Focus timer, daily habits, prioritized tasks, and upcoming calendar blocks.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={handlePrioritizeAI}
            className="flex items-center space-x-1.5 rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-cyan-700 transition shadow-sm shadow-cyan-600/20"
          >
            <ArrowUpDown className="h-4 w-4" />
            <span>Auto-Prioritize</span>
          </button>
          <button
            onClick={() => setShowNewTask(true)}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Plus className="h-4 w-4 text-blue-600" />
            <span>Add Task</span>
          </button>
          <button
            onClick={() => setShowNewHabit(true)}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Plus className="h-4 w-4 text-amber-500" />
            <span>Add Habit</span>
          </button>
        </div>
      </div>

      {/* Pomodoro Timer & Habit Streaks */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="studio-card p-6 flex flex-col items-center justify-between text-center space-y-4 border-t-4 border-t-cyan-500">
          <div className="flex items-center justify-between w-full border-b border-slate-100 pb-3">
            <div className="flex items-center space-x-2">
              <Clock className="h-4 w-4 text-cyan-600" />
              <h3 className="text-sm font-semibold text-slate-900">Focus Timer</h3>
            </div>
            <span className="rounded-md bg-cyan-50 px-2.5 py-0.5 text-xs font-medium text-cyan-700 border border-cyan-200 font-mono">
              25m
            </span>
          </div>

          <div className="py-2 w-full">
            <div className="text-5xl font-bold text-slate-900 tracking-tight font-mono tabular-nums">
              {formatTime(pomoSeconds)}
            </div>
            <input
              type="text"
              value={pomoActivity}
              onChange={(e) => setPomoActivity(e.target.value)}
              className="mt-4 w-full max-w-xs text-center text-sm font-medium text-slate-700 bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 focus:outline-none focus:border-cyan-600"
            />
          </div>

          <div className="flex items-center space-x-2.5">
            <button
              onClick={() => setPomoIsRunning(!pomoIsRunning)}
              className={`flex items-center space-x-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition shadow-xs ${
                pomoIsRunning
                  ? 'bg-amber-600 hover:bg-amber-700'
                  : 'bg-cyan-600 hover:bg-cyan-700'
              }`}
            >
              {pomoIsRunning ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              <span>{pomoIsRunning ? 'Pause' : 'Start Focus'}</span>
            </button>

            <button
              onClick={() => {
                setPomoIsRunning(false);
                setPomoSeconds(25 * 60);
              }}
              className="p-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 transition"
            >
              <RotateCcw className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-slate-500 tabular-nums">
            {overview?.totalPomodoroMinutesToday ?? 75} mins logged today
          </p>
        </div>

        {/* Habit Streaks */}
        <div className="lg:col-span-2 studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2.5">
              <Flame className="h-4 w-4 text-amber-500" />
              <h3 className="text-base font-semibold text-slate-900">Daily Habits</h3>
            </div>
            <span className="text-xs text-slate-400 tabular-nums">{habits.length} active</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {habits.map((h) => (
              <div
                key={h.id}
                className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm"
              >
                <div>
                  <p className="font-semibold text-slate-800">{h.name}</p>
                  <div className="flex items-center space-x-2.5 mt-1">
                    <span className="flex items-center gap-1 font-mono text-xs text-amber-600 font-semibold tabular-nums">
                      <Flame className="h-3.5 w-3.5 text-amber-500" /> {h.current_streak}d
                    </span>
                    <span className="text-xs text-slate-400 tabular-nums">Best: {h.best_streak}d</span>
                  </div>
                </div>

                <button
                  onClick={() => handleHabitCheckin(h.id)}
                  className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-1.5 text-xs font-semibold text-amber-800 hover:bg-amber-600 hover:text-white hover:border-amber-600 transition"
                >
                  Check in
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tasks & Calendar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2.5">
              <CheckSquare className="h-4 w-4 text-blue-600" />
              <h3 className="text-base font-semibold text-slate-900">Task List</h3>
            </div>
            <span className="text-xs text-slate-400">Sorted by priority score</span>
          </div>

          <div className="divide-y divide-slate-100">
            {tasks.map((task) => (
              <div
                key={task.id}
                onClick={() => handleToggleTask(task.id)}
                className="flex items-center justify-between py-3.5 px-2.5 rounded-xl text-sm cursor-pointer hover:bg-slate-50 transition"
              >
                <div className="flex items-center space-x-3">
                  <button className="text-slate-400 hover:text-blue-600">
                    {task.status === 'completed' ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : (
                      <Circle className="h-4 w-4 text-slate-400" />
                    )}
                  </button>

                  <div>
                    <p
                      className={`font-medium ${
                        task.status === 'completed' ? 'line-through text-slate-400' : 'text-slate-800'
                      }`}
                    >
                      {task.title}
                    </p>
                    <div className="flex items-center space-x-2 text-xs text-slate-500 mt-0.5 tabular-nums">
                      <span>{task.estimated_minutes} mins</span>
                      {task.due_date && <span>· Due {task.due_date}</span>}
                    </div>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <span className="rounded-md bg-blue-50 px-2.5 py-0.5 text-xs font-mono text-blue-700 border border-blue-200 tabular-nums">
                    Score {task.ai_priority_score}
                  </span>
                  <span
                    className={`rounded-md px-2.5 py-0.5 text-xs font-mono font-medium ${
                      task.priority === 'P1'
                        ? 'bg-rose-50 text-rose-700 border border-rose-200'
                        : task.priority === 'P2'
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-slate-100 text-slate-700 border border-slate-200'
                    }`}
                  >
                    {task.priority}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2">
              <CalendarIcon className="h-4 w-4 text-violet-600" />
              <h3 className="text-base font-semibold text-slate-900">Upcoming Events</h3>
            </div>
            <button
              onClick={() => setShowNewEvent(true)}
              className="text-xs text-blue-600 font-medium hover:underline"
            >
              + Event
            </button>
          </div>

          <div className="space-y-2.5">
            {events.map((ev) => (
              <div
                key={ev.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-sm space-y-1"
              >
                <p className="font-semibold text-slate-800">{ev.title}</p>
                <p className="text-xs text-blue-700 font-mono tabular-nums">
                  {new Date(ev.start_time).toLocaleString([], {
                    weekday: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}{' '}
                  -{' '}
                  {new Date(ev.end_time).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
                <span className="inline-block rounded-md bg-white px-2 py-0.5 text-xs font-mono text-slate-500 border border-slate-200">
                  {ev.source}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modals */}
      {showNewTask && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Create Task</h3>
            <form onSubmit={handleCreateTask} className="space-y-3.5 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Task Title</label>
                <input
                  type="text"
                  required
                  placeholder="Review Distributed Systems notes"
                  value={taskTitle}
                  onChange={(e) => setTaskTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none focus:border-blue-600"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Priority</label>
                <select
                  value={taskPriority}
                  onChange={(e) => setTaskPriority(e.target.value as any)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                >
                  <option value="P1">P1 - Urgent & Critical</option>
                  <option value="P2">P2 - Important</option>
                  <option value="P3">P3 - Moderate</option>
                  <option value="P4">P4 - Low</option>
                </select>
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Estimated Minutes</label>
                <input
                  type="number"
                  value={taskMinutes}
                  onChange={(e) => setTaskMinutes(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewTask(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNewHabit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Add Daily Habit</h3>
            <form onSubmit={handleCreateHabit} className="space-y-3.5 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Habit Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Read 20 mins"
                  value={habitName}
                  onChange={(e) => setHabitName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none focus:border-amber-500"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Category</label>
                <select
                  value={habitCategory}
                  onChange={(e) => setHabitCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                >
                  <option>Health</option>
                  <option>Learning</option>
                  <option>Productivity</option>
                  <option>Mindfulness</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewHabit(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 text-white font-medium hover:bg-amber-700"
                >
                  Save Habit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showNewEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Add Calendar Event</h3>
            <form onSubmit={handleCreateEvent} className="space-y-3.5 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Title</label>
                <input
                  type="text"
                  required
                  placeholder="Distributed Systems Exam"
                  value={eventTitle}
                  onChange={(e) => setEventTitle(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Start Time</label>
                <input
                  type="datetime-local"
                  required
                  value={eventStart}
                  onChange={(e) => setEventStart(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">End Time</label>
                <input
                  type="datetime-local"
                  required
                  value={eventEnd}
                  onChange={(e) => setEventEnd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowNewEvent(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700"
                >
                  Add Event
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
