import { localStore, Task, Habit, HabitLog, CalendarEvent, PomodoroSession } from '../../db/localStore.js';
import { EventService } from '../events/eventService.js';
import { generateAIContent } from '../../config/gemini.js';

export interface ProductivityOverview {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  activeHabitsCount: number;
  totalPomodoroMinutesToday: number;
  upcomingEventsCount: number;
  taskPrioritizationMatrix: {
    urgentImportant: Task[]; // P1
    importantNotUrgent: Task[]; // P2
    urgentNotImportant: Task[]; // P3
    neither: Task[]; // P4
  };
}

export class ProductivityService {
  public static async getOverview(userId: string): Promise<ProductivityOverview> {
    const tasks = localStore.tasks.filter((t) => t.user_id === userId);
    const habits = localStore.habits.filter((h) => h.user_id === userId);
    const cal = localStore.calendarEvents.filter((c) => c.user_id === userId);

    const todayStr = new Date().toISOString().split('T')[0];
    const pomos = localStore.pomodoroSessions.filter(
      (p) => p.user_id === userId && p.completed_at.startsWith(todayStr)
    );

    const totalPomoMins = pomos.reduce((sum, p) => sum + p.duration_minutes, 0);

    const matrix = {
      urgentImportant: tasks.filter((t) => t.priority === 'P1' && t.status !== 'completed'),
      importantNotUrgent: tasks.filter((t) => t.priority === 'P2' && t.status !== 'completed'),
      urgentNotImportant: tasks.filter((t) => t.priority === 'P3' && t.status !== 'completed'),
      neither: tasks.filter((t) => t.priority === 'P4' && t.status !== 'completed'),
    };

    return {
      totalTasks: tasks.length,
      completedTasks: tasks.filter((t) => t.status === 'completed').length,
      pendingTasks: tasks.filter((t) => t.status !== 'completed').length,
      activeHabitsCount: habits.length,
      totalPomodoroMinutesToday: totalPomoMins,
      upcomingEventsCount: cal.length,
      taskPrioritizationMatrix: matrix,
    };
  }

  // Tasks
  public static async getTasks(userId: string): Promise<Task[]> {
    return localStore.tasks.filter((t) => t.user_id === userId);
  }

  public static async createTask(
    userId: string,
    data: Omit<Task, 'id' | 'user_id' | 'created_at' | 'ai_priority_score'>
  ): Promise<Task> {
    const priorityWeights = { P1: 90, P2: 75, P3: 50, P4: 25 };
    const baseScore = priorityWeights[data.priority as keyof typeof priorityWeights] || 50;

    const newTask: Task = {
      id: `task-${Date.now()}`,
      user_id: userId,
      project_id: data.project_id,
      title: data.title,
      description: data.description,
      priority: data.priority || 'P3',
      status: data.status || 'todo',
      due_date: data.due_date || new Date().toISOString().split('T')[0],
      ai_priority_score: baseScore,
      estimated_minutes: Number(data.estimated_minutes || 30),
      created_at: new Date().toISOString(),
    };

    localStore.tasks.unshift(newTask);

    await EventService.logEvent(
      userId,
      'productivity',
      'task_created',
      `Created task "${newTask.title}" [${newTask.priority}]`,
      { taskId: newTask.id, priority: newTask.priority }
    );

    return newTask;
  }

  public static async updateTask(
    userId: string,
    id: string,
    updates: Partial<Task>
  ): Promise<Task | null> {
    const task = localStore.tasks.find((t) => t.user_id === userId && t.id === id);
    if (!task) return null;

    const wasCompleted = task.status === 'completed';
    Object.assign(task, updates);

    if (updates.status === 'completed' && !wasCompleted) {
      task.completed_at = new Date().toISOString();
      await EventService.logEvent(
        userId,
        'productivity',
        'task_completed',
        `Completed task "${task.title}"`,
        { taskId: task.id }
      );
    }

    return task;
  }

  public static async prioritizeTasksWithAI(userId: string): Promise<Task[]> {
    const tasks = localStore.tasks.filter((t) => t.user_id === userId && t.status !== 'completed');
    if (tasks.length === 0) return [];

    const prompt = `Rank and assign priority scores (0-100) and optimal execution sequence for these tasks:
${JSON.stringify(tasks.map((t) => ({ id: t.id, title: t.title, priority: t.priority, due_date: t.due_date, estimated_minutes: t.estimated_minutes })))}`;

    const systemPrompt = `You are an AI Executive Productivity Coach.
Output a JSON array of objects with:
"id": Task ID string,
"ai_priority_score": Number (0-100),
"priority": "P1" | "P2" | "P3" | "P4",
"reasoning": Short explanation of why it is prioritized
Output strictly valid JSON.`;

    try {
      const response = await generateAIContent(prompt, {
        systemPrompt,
        temperature: 0.1,
        responseFormat: 'json',
      });
      const parsed = JSON.parse(response.replace(/```json/g, '').replace(/```/g, '').trim());
      const rankings = Array.isArray(parsed) ? parsed : (parsed.tasks || []);

      for (const rank of rankings) {
        const t = tasks.find((item) => item.id === rank.id);
        if (t) {
          t.ai_priority_score = Number(rank.ai_priority_score || t.ai_priority_score);
          if (rank.priority) t.priority = rank.priority;
        }
      }
    } catch {
      // Fallback rule-based prioritization
      for (const t of tasks) {
        let score = 50;
        if (t.priority === 'P1') score += 40;
        else if (t.priority === 'P2') score += 25;
        else if (t.priority === 'P3') score += 10;
        t.ai_priority_score = Math.min(99, score);
      }
    }

    tasks.sort((a, b) => b.ai_priority_score - a.ai_priority_score);
    return tasks;
  }

  // Habits
  public static async getHabits(userId: string): Promise<Habit[]> {
    return localStore.habits.filter((h) => h.user_id === userId);
  }

  public static async createHabit(
    userId: string,
    data: Omit<Habit, 'id' | 'user_id' | 'created_at' | 'current_streak' | 'best_streak'>
  ): Promise<Habit> {
    const newHabit: Habit = {
      id: `hab-${Date.now()}`,
      user_id: userId,
      name: data.name,
      category: data.category || 'Health',
      frequency: data.frequency || 'daily',
      target_days: data.target_days || 7,
      current_streak: 0,
      best_streak: 0,
      created_at: new Date().toISOString(),
    };

    localStore.habits.push(newHabit);
    return newHabit;
  }

  public static async checkinHabit(userId: string, habitId: string): Promise<Habit | null> {
    const habit = localStore.habits.find((h) => h.user_id === userId && h.id === habitId);
    if (!habit) return null;

    const todayStr = new Date().toISOString().split('T')[0];
    const existingLog = localStore.habitLogs.find(
      (l) => l.user_id === userId && l.habit_id === habitId && l.completed_date === todayStr
    );

    if (!existingLog) {
      localStore.habitLogs.push({
        id: `hl-${Date.now()}`,
        user_id: userId,
        habit_id: habitId,
        completed_date: todayStr,
        created_at: new Date().toISOString(),
      });

      habit.current_streak += 1;
      if (habit.current_streak > habit.best_streak) {
        habit.best_streak = habit.current_streak;
      }
      habit.last_completed_at = todayStr;

      await EventService.logEvent(
        userId,
        'productivity',
        'habit_completed',
        `Completed habit "${habit.name}" (Streak: ${habit.current_streak} days 🔥)`,
        { habitId: habit.id, streak: habit.current_streak }
      );
    }

    return habit;
  }

  // Pomodoro Sessions
  public static async logPomodoro(
    userId: string,
    data: { duration_minutes?: number; task_id?: string; tag?: string; notes?: string }
  ): Promise<PomodoroSession> {
    const session: PomodoroSession = {
      id: `pomo-${Date.now()}`,
      user_id: userId,
      task_id: data.task_id,
      duration_minutes: data.duration_minutes || 25,
      tag: data.tag || 'Deep Work',
      notes: data.notes || '',
      completed_at: new Date().toISOString(),
    };

    localStore.pomodoroSessions.push(session);

    await EventService.logEvent(
      userId,
      'productivity',
      'pomodoro_completed',
      `Completed ${session.duration_minutes}-minute Pomodoro focus session [${session.tag}]`,
      { duration: session.duration_minutes, tag: session.tag, taskId: session.task_id }
    );

    return session;
  }

  // Calendar
  public static async getCalendarEvents(
    userId: string,
    startDate?: string,
    endDate?: string
  ): Promise<CalendarEvent[]> {
    let events = localStore.calendarEvents.filter((c) => c.user_id === userId);
    if (startDate) {
      events = events.filter((c) => new Date(c.start_time) >= new Date(startDate));
    }
    if (endDate) {
      events = events.filter((c) => new Date(c.end_time) <= new Date(endDate));
    }
    return events;
  }

  public static async createCalendarEvent(
    userId: string,
    data: Omit<CalendarEvent, 'id' | 'user_id' | 'created_at'>
  ): Promise<CalendarEvent> {
    const event: CalendarEvent = {
      id: `cal-${Date.now()}`,
      user_id: userId,
      title: data.title,
      description: data.description,
      start_time: data.start_time,
      end_time: data.end_time,
      location: data.location,
      is_all_day: Boolean(data.is_all_day),
      source: data.source || 'local',
      created_at: new Date().toISOString(),
    };

    localStore.calendarEvents.push(event);

    await EventService.logEvent(
      userId,
      'productivity',
      'calendar_event_created',
      `Scheduled event "${event.title}" on ${new Date(event.start_time).toLocaleDateString()}`,
      { eventId: event.id, startTime: event.start_time }
    );

    return event;
  }
}
