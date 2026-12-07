export interface UserProfile {
  id: string;
  email: string;
  full_name: string;
  role?: 'admin' | 'user';
  avatar_url?: string;
}

export interface PomodoroSession {
  id: string;
  user_id: string;
  duration_minutes: number;
  activity_type: string;
  created_at: string;
}

export interface IntelligenceDashboardData {
  healthScore: number;
  todayBriefing: string;
  insights: DailyInsight[];
  recentEvents: EventItem[];
  riskAlerts: Array<{ issue: string; severity: 'low' | 'medium' | 'high'; remedy: string }>;
  proactiveActionItems: Array<{ title: string; priority: string; module: string }>;
  crossModuleStats: {
    weeklyFocusHours: number;
    budgetRemainingPercentage: number;
    examReadinessPercentage: number;
    activeHabitStreakAvg: number;
  };
}

export interface EventItem {
  id: string;
  user_id: string;
  module: 'finance' | 'study' | 'projects' | 'productivity' | 'assistant' | 'system';
  type: string;
  description: string;
  metadata?: Record<string, any>;
  timestamp: string;
}

export interface DailyInsight {
  id: string;
  user_id: string;
  date: string;
  summary: string;
  action_items: Array<{ title: string; priority: string; module: string }>;
  risk_factors: Array<{ issue: string; severity: 'low' | 'medium' | 'high'; remedy: string }>;
  cross_module_analysis: string;
  health_score: number;
  created_at: string;
}

export interface FinanceOverview {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  activeSubscriptionsCount: number;
  monthlySubscriptionCost: number;
  budgetUtilization: Array<{
    category: string;
    spent: number;
    limit: number;
    percentage: number;
  }>;
}

export interface Expense {
  id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  payment_method: string;
  is_recurring: boolean;
}

export interface Income {
  id: string;
  amount: number;
  source: string;
  description: string;
  date: string;
}

export interface Subscription {
  id: string;
  name: string;
  amount: number;
  billing_cycle: 'monthly' | 'yearly';
  next_billing_date: string;
  category: string;
}

export interface Budget {
  id: string;
  category: string;
  monthly_limit: number;
  spent?: number;
}

export interface SpendingForecast {
  daysPassedInMonth: number;
  daysRemainingInMonth: number;
  totalDaysInMonth: number;
  currentSpend: number;
  dailyBurnRate: number;
  projectedMonthEndSpend: number;
  budgetLimit: number;
  budgetRunwayRemaining: number;
  runwayDailyBudgetRemaining: number;
  riskStatus: 'safe' | 'warning' | 'critical';
}

export interface AnomalyAlert {
  type: 'spending_outlier' | 'category_spike' | 'unusual_frequency';
  expense_id?: string;
  amount: number;
  category: string;
  warning: string;
}

export interface StudyMaterial {
  id: string;
  title: string;
  topic: string;
  summary?: string;
  key_concepts?: string[];
  file_name?: string;
  file_size?: number;
  subject?: string;
  content_preview?: string;
  page_count?: number;
  created_at: string;
}

export interface Flashcard {
  id: string;
  material_id?: string;
  topic: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  question: string;
  answer: string;
  ease_factor: number;
  interval_days: number;
  review_count?: number;
  repetitions?: number;
  next_review?: string;
  next_review_date?: string;
}

export interface MCQ {
  id: string;
  material_id?: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  topic: string;
  user_attempts: number;
  is_correct?: boolean;
}

export interface StudyAnalytics {
  totalMaterials: number;
  totalFlashcards: number;
  totalMCQs: number;
  quizzesAttempted: number;
  overallAccuracy: number;
  weakTopics: Array<{ topic: string; incorrectAttempts: number; totalAttempts: number; failureRate: number }>;
  recommendedFocus: string[];
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: 'active' | 'in_progress' | 'completed' | 'on_hold';
  target_date: string;
  progress: number;
}

export interface GithubRepo {
  id: string;
  project_id?: string;
  repo_name: string;
  repo_url: string;
  default_branch: string;
  open_issues_count: number;
  stars_count: number;
  synced_at: string;
}

export interface Issue {
  id: string;
  project_id: string;
  title: string;
  github_issue_id?: string;
  state: 'open' | 'closed';
  estimated_hours: number;
  labels: string[];
  created_at: string;
}

export interface ProjectVelocity {
  projectId: string;
  projectName: string;
  totalIssues: number;
  closedIssues: number;
  openIssues: number;
  completionRate: number;
  weeklyVelocity: number;
  estimatedWeeksToCompletion: number;
  predictedCompletionDate: string;
}

export interface Task {
  id: string;
  project_id?: string;
  title: string;
  description?: string;
  priority: 'P1' | 'P2' | 'P3' | 'P4';
  status: 'todo' | 'in_progress' | 'completed';
  due_date?: string;
  ai_priority_score: number;
  estimated_minutes: number;
  created_at: string;
  completed_at?: string;
}

export interface Habit {
  id: string;
  name: string;
  category: string;
  frequency: string;
  target_days: number;
  current_streak: number;
  best_streak: number;
  last_completed_at?: string;
}

export interface CalendarEvent {
  id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  is_all_day: boolean;
  source: 'google' | 'local' | 'ai_generated';
}

export interface ProductivityOverview {
  totalTasks: number;
  completedTasks: number;
  pendingTasks: number;
  activeHabitsCount: number;
  totalPomodoroMinutesToday: number;
  upcomingEventsCount: number;
  taskPrioritizationMatrix: {
    urgentImportant: Task[];
    importantNotUrgent: Task[];
    urgentNotImportant: Task[];
    neither: Task[];
  };
}

export interface OrchestrationResponse {
  answer: string;
  toolsCalled: string[];
  toolResults: Record<string, any>;
  verification: {
    verified: boolean;
    contradictionsFound: string[];
    reconciliationsApplied: string[];
    confidenceScore: number;
  };
  steps: Array<{
    stage: string;
    description: string;
    details?: any;
  }>;
  memoryUpdated?: boolean;
}
