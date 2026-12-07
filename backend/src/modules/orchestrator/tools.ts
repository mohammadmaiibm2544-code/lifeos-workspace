import { FinanceService } from '../finance/finance.service.js';
import { StudyService } from '../study/study.service.js';
import { ProjectsService } from '../projects/projects.service.js';
import { ProductivityService } from '../productivity/productivity.service.js';
import { MemoryService } from '../memory/memoryService.js';
import { EventService } from '../events/eventService.js';

export interface ToolDefinition {
  name: string;
  description: string;
  parameters: Record<string, any>;
  execute: (userId: string, args: Record<string, any>) => Promise<any>;
}

export const orchestratorTools: Record<string, ToolDefinition> = {
  query_finance: {
    name: 'query_finance',
    description: 'Query financial status, overview, recent expenses, income, monthly budgets, and spending forecast.',
    parameters: {
      type: 'object',
      properties: {
        timeframe: { type: 'string', description: 'current_month, recent, or all' },
        category: { type: 'string', description: 'Optional category filter e.g. Food, Education, Transit' },
      },
    },
    execute: async (userId: string, args: any) => {
      const overview = await FinanceService.getOverview(userId);
      const forecast = await FinanceService.getForecast(userId);
      const anomalies = await FinanceService.getAnomalies(userId);
      const recentExpenses = (await FinanceService.getExpenses(userId)).slice(0, 10);
      return {
        overview,
        forecast,
        anomalies,
        recentExpenses,
      };
    },
  },

  query_study: {
    name: 'query_study',
    description: 'Query study materials, flashcards, weak topic analytics, and active study schedules.',
    parameters: {
      type: 'object',
      properties: {
        topic: { type: 'string', description: 'Optional specific topic filter' },
        weak_topics_only: { type: 'boolean', description: 'Whether to focus on weak topics with high error rates' },
      },
    },
    execute: async (userId: string, args: any) => {
      const materials = await StudyService.getMaterials(userId);
      const analytics = await StudyService.getAnalytics(userId);
      const flashcards = (await StudyService.getFlashcards(userId)).slice(0, 8);
      return {
        materials: materials.map((m) => ({ id: m.id, title: m.title, topic: m.topic, summary: m.summary })),
        analytics,
        flashcards: flashcards.map((f) => ({ question: f.question, answer: f.answer, topic: f.topic, difficulty: f.difficulty })),
      };
    },
  },

  query_projects: {
    name: 'query_projects',
    description: 'Query engineering projects, GitHub repositories, issues, open milestones, and velocity predictions.',
    parameters: {
      type: 'object',
      properties: {
        projectId: { type: 'string', description: 'Optional project ID filter' },
        status: { type: 'string', description: 'active, in_progress, completed' },
      },
    },
    execute: async (userId: string, args: any) => {
      const projects = await ProjectsService.getProjects(userId);
      const repos = await ProjectsService.getRepos(userId);
      const issues = await ProjectsService.getIssues(userId, args?.projectId);
      const velocities = await Promise.all(
        projects.map((p) => ProjectsService.calculateVelocity(userId, p.id))
      );
      return {
        projects,
        repos,
        openIssues: issues.filter((i) => i.state === 'open'),
        velocities,
      };
    },
  },

  query_calendar: {
    name: 'query_calendar',
    description: 'Query scheduled calendar events, meetings, exams, and identify time conflicts.',
    parameters: {
      type: 'object',
      properties: {
        startDate: { type: 'string', description: 'Start date in ISO or YYYY-MM-DD format' },
        endDate: { type: 'string', description: 'End date in ISO or YYYY-MM-DD format' },
      },
    },
    execute: async (userId: string, args: any) => {
      const events = await ProductivityService.getCalendarEvents(userId, args?.startDate, args?.endDate);
      return {
        events: events.map((e) => ({
          id: e.id,
          title: e.title,
          start_time: e.start_time,
          end_time: e.end_time,
          is_all_day: e.is_all_day,
          source: e.source,
          location: e.location,
        })),
      };
    },
  },

  query_habits_tasks: {
    name: 'query_habits_tasks',
    description: 'Query active habits, current streaks, and prioritized daily tasks.',
    parameters: {
      type: 'object',
      properties: {
        status: { type: 'string', description: 'todo, in_progress, completed' },
      },
    },
    execute: async (userId: string, args: any) => {
      const overview = await ProductivityService.getOverview(userId);
      const habits = await ProductivityService.getHabits(userId);
      const tasks = await ProductivityService.getTasks(userId);
      return {
        overview,
        habits: habits.map((h) => ({ name: h.name, streak: h.current_streak, category: h.category, frequency: h.frequency })),
        pendingTasks: tasks.filter((t) => t.status !== 'completed').slice(0, 10),
      };
    },
  },

  manage_memory: {
    name: 'manage_memory',
    description: 'Retrieve or store user preferences, lifestyle patterns, recurring goals, and financial constraints.',
    parameters: {
      type: 'object',
      properties: {
        action: { type: 'string', enum: ['get', 'set'] },
        key: { type: 'string' },
        value: { type: 'string' },
        category: { type: 'string' },
      },
    },
    execute: async (userId: string, args: any) => {
      if (args.action === 'set' && args.key && args.value) {
        const item = await MemoryService.setMemory(userId, args.key, args.value, args.category);
        return { success: true, savedMemory: item };
      }
      const memories = await MemoryService.getMemories(userId, args?.category);
      return { memories };
    },
  },

  log_event: {
    name: 'log_event',
    description: 'Log an action or system milestone directly into the centralized events bus.',
    parameters: {
      type: 'object',
      properties: {
        module: { type: 'string' },
        type: { type: 'string' },
        description: { type: 'string' },
      },
    },
    execute: async (userId: string, args: any) => {
      const event = await EventService.logEvent(
        userId,
        args.module || 'assistant',
        args.type || 'ai_action',
        args.description || 'AI Orchestrator executed task'
      );
      return { success: true, eventId: event.id };
    },
  },
};
