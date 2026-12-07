export interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  created_at: string;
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

export interface Expense {
  id: string;
  user_id: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  payment_method: string;
  is_recurring: boolean;
  created_at: string;
}

export interface Income {
  id: string;
  user_id: string;
  amount: number;
  source: string;
  description: string;
  date: string;
  is_recurring: boolean;
  created_at: string;
}

export interface Subscription {
  id: string;
  user_id: string;
  name: string;
  amount: number;
  billing_cycle: string;
  next_billing_date: string;
  category: string;
  status: 'active' | 'paused' | 'cancelled';
  created_at: string;
}

export interface Budget {
  id: string;
  user_id: string;
  category: string;
  monthly_limit: number;
  month_year: string;
  created_at: string;
}

export interface StudyMaterial {
  id: string;
  user_id: string;
  title: string;
  file_url?: string;
  file_name?: string;
  file_size?: number;
  raw_text?: string;
  summary?: string;
  key_concepts?: string[];
  topic: string;
  created_at: string;
}

export interface Flashcard {
  id: string;
  user_id: string;
  material_id?: string;
  question: string;
  answer: string;
  topic: string;
  difficulty: 'easy' | 'medium' | 'hard';
  next_review: string;
  review_count: number;
  ease_factor: number;
  interval_days: number;
  created_at: string;
}

export interface MCQ {
  id: string;
  user_id: string;
  material_id?: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  topic: string;
  user_attempts: number;
  is_correct?: boolean;
  created_at: string;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  mcq_id: string;
  selected_index: number;
  is_correct: boolean;
  topic: string;
  attempted_at: string;
}

export interface Project {
  id: string;
  user_id: string;
  name: string;
  description: string;
  status: 'active' | 'in_progress' | 'completed' | 'on_hold';
  target_date: string;
  progress: number;
  created_at: string;
  updated_at: string;
}

export interface GithubRepo {
  id: string;
  user_id: string;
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
  user_id: string;
  project_id: string;
  github_issue_id?: string;
  title: string;
  state: 'open' | 'closed';
  labels: string[];
  due_date?: string;
  estimated_hours: number;
  created_at: string;
}

export interface Task {
  id: string;
  user_id: string;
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
  user_id: string;
  name: string;
  category: string;
  frequency: string;
  target_days: number;
  current_streak: number;
  best_streak: number;
  last_completed_at?: string;
  created_at: string;
}

export interface HabitLog {
  id: string;
  user_id: string;
  habit_id: string;
  completed_date: string;
  notes?: string;
  created_at: string;
}

export interface CalendarEvent {
  id: string;
  user_id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  location?: string;
  is_all_day: boolean;
  source: 'google' | 'local' | 'ai_generated';
  created_at: string;
}

export interface PomodoroSession {
  id: string;
  user_id: string;
  task_id?: string;
  duration_minutes: number;
  tag: string;
  notes?: string;
  completed_at: string;
}

export interface MemoryItem {
  id: string;
  user_id: string;
  key: string;
  value: string;
  category: 'preference' | 'habit_pattern' | 'goal' | 'constraint' | 'financial_rule';
  confidence: number;
  updated_at: string;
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

// In-Memory Global Datastore for Local/Demo Mode & Tests
class LocalDatastore {
  public users: User[] = [];
  public events: EventItem[] = [];
  public expenses: Expense[] = [];
  public income: Income[] = [];
  public subscriptions: Subscription[] = [];
  public budgets: Budget[] = [];
  public studyMaterials: StudyMaterial[] = [];
  public flashcards: Flashcard[] = [];
  public mcqs: MCQ[] = [];
  public quizAttempts: QuizAttempt[] = [];
  public projects: Project[] = [];
  public githubRepos: GithubRepo[] = [];
  public issues: Issue[] = [];
  public tasks: Task[] = [];
  public habits: Habit[] = [];
  public habitLogs: HabitLog[] = [];
  public calendarEvents: CalendarEvent[] = [];
  public pomodoroSessions: PomodoroSession[] = [];
  public memory: MemoryItem[] = [];
  public dailyInsights: DailyInsight[] = [];

  constructor() {
    this.seedDefaultData();
  }

  public seedDefaultData() {
    const demoUserId = '00000000-0000-0000-0000-000000000001';
    const now = new Date().toISOString();
    const todayStr = new Date().toISOString().split('T')[0];

    this.users = [
      {
        id: demoUserId,
        email: 'alex.lifeos@example.com',
        full_name: 'Alex Vance',
        avatar_url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        created_at: now,
      },
    ];

    // Finance Data
    this.expenses = [
      { id: 'exp-1', user_id: demoUserId, amount: 450, category: 'Food', description: 'Grocery shopping', date: todayStr, payment_method: 'UPI', is_recurring: false, created_at: now },
      { id: 'exp-2', user_id: demoUserId, amount: 120, category: 'Transit', description: 'Metro card topup', date: todayStr, payment_method: 'Card', is_recurring: false, created_at: now },
      { id: 'exp-3', user_id: demoUserId, amount: 800, category: 'Education', description: 'Advanced Algorithm handbook', date: todayStr, payment_method: 'UPI', is_recurring: false, created_at: now },
      { id: 'exp-4', user_id: demoUserId, amount: 2400, category: 'Rent', description: 'Monthly co-working desk', date: '2026-08-01', payment_method: 'Bank', is_recurring: true, created_at: now },
    ];

    this.income = [
      { id: 'inc-1', user_id: demoUserId, amount: 35000, source: 'Freelance Software', description: 'Frontend design milestone', date: '2026-08-05', is_recurring: false, created_at: now },
      { id: 'inc-2', user_id: demoUserId, amount: 15000, source: 'Teaching Assistant Stipend', description: 'University monthly stipend', date: '2026-08-10', is_recurring: true, created_at: now },
    ];

    this.subscriptions = [
      { id: 'sub-1', user_id: demoUserId, name: 'GitHub Copilot / Pro', amount: 820, billing_cycle: 'monthly', next_billing_date: '2026-09-01', category: 'Software', status: 'active', created_at: now },
      { id: 'sub-2', user_id: demoUserId, name: 'Cloud Server VPS', amount: 450, billing_cycle: 'monthly', next_billing_date: '2026-09-05', category: 'Software', status: 'active', created_at: now },
    ];

    this.budgets = [
      { id: 'bud-1', user_id: demoUserId, category: 'Food', monthly_limit: 6000, month_year: '2026-08', created_at: now },
      { id: 'bud-2', user_id: demoUserId, category: 'Transit', monthly_limit: 2000, month_year: '2026-08', created_at: now },
      { id: 'bud-3', user_id: demoUserId, category: 'Education', monthly_limit: 4000, month_year: '2026-08', created_at: now },
    ];

    // Study Data
    const materialId = 'mat-1';
    this.studyMaterials = [
      {
        id: materialId,
        user_id: demoUserId,
        title: 'Distributed Systems & Consensus Algorithms',
        file_name: 'distributed_systems_exam_prep.pdf',
        file_size: 2450000,
        summary: 'Comprehensive guide covering Paxos, Raft, Byzantine Fault Tolerance, and CAP Theorem tradeoffs.',
        key_concepts: ['Raft Leader Election', 'Log Replication', 'CAP Theorem', 'BFT Quorum'],
        topic: 'Distributed Systems',
        created_at: now,
      },
    ];

    this.flashcards = [
      { id: 'fc-1', user_id: demoUserId, material_id: materialId, question: 'What are the two subproblems of the Raft consensus algorithm?', answer: 'Leader Election and Log Replication.', topic: 'Distributed Systems', difficulty: 'easy', next_review: now, review_count: 3, ease_factor: 2.5, interval_days: 2, created_at: now },
      { id: 'fc-2', user_id: demoUserId, material_id: materialId, question: 'What does the CAP theorem state?', answer: 'A distributed data store can only provide two of three guarantees: Consistency, Availability, and Partition tolerance.', topic: 'Distributed Systems', difficulty: 'medium', next_review: now, review_count: 2, ease_factor: 2.3, interval_days: 1, created_at: now },
      { id: 'fc-3', user_id: demoUserId, material_id: materialId, question: 'What quorum size is required for Byzantine Fault Tolerance with f faulty nodes?', answer: '3f + 1 total nodes (with 2f + 1 quorum).', topic: 'Distributed Systems', difficulty: 'hard', next_review: now, review_count: 1, ease_factor: 2.0, interval_days: 1, created_at: now },
    ];

    this.mcqs = [
      {
        id: 'mcq-1',
        user_id: demoUserId,
        material_id: materialId,
        question: 'Under network partition, if a system chooses Consistency over Availability (CP), what happens to requests in the isolated partition?',
        options: ['They are executed and queued', 'They are rejected or timed out', 'They are redirected to client cache', 'They are processed with eventual consistency'],
        correct_index: 1,
        explanation: 'In a CP system, requests to the minority partition are rejected to avoid split-brain inconsistencies.',
        topic: 'CAP Theorem',
        user_attempts: 2,
        is_correct: true,
        created_at: now,
      },
      {
        id: 'mcq-2',
        user_id: demoUserId,
        material_id: materialId,
        question: 'In Raft consensus, how does a candidate win an election?',
        options: ['By having the lowest node ID', 'By receiving votes from a majority of nodes in the cluster', 'By executing the highest number of transactions', 'By pinging the previous leader'],
        correct_index: 1,
        explanation: 'A candidate node transitions to leader once it gathers positive votes from a strict quorum majority.',
        topic: 'Raft Consensus',
        user_attempts: 1,
        is_correct: false,
        created_at: now,
      },
    ];

    this.quizAttempts = [
      { id: 'qa-1', user_id: demoUserId, mcq_id: 'mcq-2', selected_index: 2, is_correct: false, topic: 'Raft Consensus', attempted_at: now },
      { id: 'qa-2', user_id: demoUserId, mcq_id: 'mcq-1', selected_index: 1, is_correct: true, topic: 'CAP Theorem', attempted_at: now },
    ];

    // Projects & GitHub Data
    const projectId = 'proj-1';
    this.projects = [
      {
        id: projectId,
        user_id: demoUserId,
        name: 'AI LifeOS Core Platform',
        description: 'Building multi-agent autonomous personal intelligence system with Gemini and Supabase.',
        status: 'in_progress',
        target_date: '2026-09-15',
        progress: 68,
        created_at: now,
        updated_at: now,
      },
      {
        id: 'proj-2',
        user_id: demoUserId,
        name: 'Distributed Key-Value Engine',
        description: 'LSM-tree storage engine with Raft replication in Rust.',
        status: 'active',
        target_date: '2026-10-01',
        progress: 35,
        created_at: now,
        updated_at: now,
      },
    ];

    this.githubRepos = [
      {
        id: 'repo-1',
        user_id: demoUserId,
        project_id: projectId,
        repo_name: 'alex/ai-lifeos',
        repo_url: 'https://github.com/alex/ai-lifeos',
        default_branch: 'main',
        open_issues_count: 5,
        stars_count: 142,
        synced_at: now,
      },
    ];

    this.issues = [
      { id: 'iss-1', user_id: demoUserId, project_id: projectId, github_issue_id: '#104', title: 'Implement cross-module contradiction verifier', state: 'open', labels: ['enhancement', 'ai-agent'], estimated_hours: 3.5, created_at: now },
      { id: 'iss-2', user_id: demoUserId, project_id: projectId, github_issue_id: '#105', title: 'Optimize PDF parsing token chunking', state: 'closed', labels: ['performance'], estimated_hours: 2.0, created_at: now },
      { id: 'iss-3', user_id: demoUserId, project_id: projectId, github_issue_id: '#106', title: 'Integrate Cmd+K keyboard palette shortcut', state: 'closed', labels: ['ui/ux'], estimated_hours: 1.5, created_at: now },
    ];

    // Productivity Data
    this.tasks = [
      { id: 'task-1', user_id: demoUserId, project_id: projectId, title: 'Review Distributed Systems exam materials (Paxos & Raft)', priority: 'P1', status: 'in_progress', due_date: todayStr, ai_priority_score: 95.0, estimated_minutes: 90, created_at: now },
      { id: 'task-2', user_id: demoUserId, project_id: projectId, title: 'Fix GitHub webhook sync edge case', priority: 'P2', status: 'todo', due_date: todayStr, ai_priority_score: 82.0, estimated_minutes: 45, created_at: now },
      { id: 'task-3', user_id: demoUserId, title: 'Audit monthly subscriptions and cloud costs', priority: 'P3', status: 'todo', due_date: todayStr, ai_priority_score: 65.0, estimated_minutes: 30, created_at: now },
      { id: 'task-4', user_id: demoUserId, title: 'Complete 3 Pomodoro study sessions', priority: 'P1', status: 'completed', due_date: todayStr, ai_priority_score: 90.0, estimated_minutes: 75, created_at: now, completed_at: now },
    ];

    this.habits = [
      { id: 'hab-1', user_id: demoUserId, name: 'Deep Work / Study 2 Hours', category: 'Learning', frequency: 'daily', target_days: 7, current_streak: 8, best_streak: 14, last_completed_at: todayStr, created_at: now },
      { id: 'hab-2', user_id: demoUserId, name: 'Gym / 30 Min Exercise', category: 'Health', frequency: 'daily', target_days: 5, current_streak: 4, best_streak: 12, last_completed_at: todayStr, created_at: now },
      { id: 'hab-3', user_id: demoUserId, name: 'Log All Daily Expenses', category: 'Finance', frequency: 'daily', target_days: 7, current_streak: 11, best_streak: 21, last_completed_at: todayStr, created_at: now },
      { id: 'hab-4', user_id: demoUserId, name: 'Night Review & Journaling', category: 'Mindfulness', frequency: 'daily', target_days: 7, current_streak: 0, best_streak: 6, last_completed_at: undefined, created_at: now },
    ];

    this.calendarEvents = [
      { id: 'cal-1', user_id: demoUserId, title: 'Distributed Systems Final Exam', description: 'Hall B - Final Exam covering Modules 1-6', start_time: `${todayStr}T14:00:00.000Z`, end_time: `${todayStr}T17:00:00.000Z`, location: 'Science Hall B', is_all_day: false, source: 'google', created_at: now },
      { id: 'cal-2', user_id: demoUserId, title: 'Project Team Sync', description: 'Weekly architecture review', start_time: `${todayStr}T10:00:00.000Z`, end_time: `${todayStr}T11:00:00.000Z`, location: 'Google Meet', is_all_day: false, source: 'google', created_at: now },
      { id: 'cal-3', user_id: demoUserId, title: 'Deep Study Window', description: 'Focus on Raft & Byzantine Quorums', start_time: `${todayStr}T08:00:00.000Z`, end_time: `${todayStr}T09:45:00.000Z`, location: 'Library Desk', is_all_day: false, source: 'ai_generated', created_at: now },
    ];

    this.pomodoroSessions = [
      { id: 'pomo-1', user_id: demoUserId, task_id: 'task-1', duration_minutes: 25, tag: 'Study', notes: 'Raft consensus state transitions', completed_at: now },
      { id: 'pomo-2', user_id: demoUserId, task_id: 'task-1', duration_minutes: 25, tag: 'Study', notes: 'CAP theorem proofs', completed_at: now },
      { id: 'pomo-3', user_id: demoUserId, task_id: 'task-4', duration_minutes: 25, tag: 'Deep Work', notes: 'Completed task verification', completed_at: now },
    ];

    // Memory Table
    this.memory = [
      { id: 'mem-1', user_id: demoUserId, key: 'monthly_budget_ceiling', value: 'Monthly discretionary spending target is capped at ₹10,000.', category: 'financial_rule', confidence: 0.95, updated_at: now },
      { id: 'mem-2', user_id: demoUserId, key: 'upcoming_exam', value: 'Exam on Distributed Systems scheduled for Friday.', category: 'goal', confidence: 0.99, updated_at: now },
      { id: 'mem-3', user_id: demoUserId, key: 'peak_focus_time', value: 'User has highest cognitive retention during morning 08:00-11:30 AM blocks.', category: 'habit_pattern', confidence: 0.92, updated_at: now },
      { id: 'mem-4', user_id: demoUserId, key: 'currency_preference', value: 'Primary active currency is INR (₹).', category: 'preference', confidence: 1.0, updated_at: now },
    ];

    // Events Bus (Single Source of Truth)
    this.events = [
      { id: 'ev-1', user_id: demoUserId, module: 'finance', type: 'expense_logged', description: 'Logged ₹450 for Grocery shopping (Food)', metadata: { amount: 450, category: 'Food' }, timestamp: now },
      { id: 'ev-2', user_id: demoUserId, module: 'study', type: 'flashcards_reviewed', description: 'Reviewed 3 Distributed Systems flashcards with 100% recall', metadata: { count: 3, accuracy: 1.0 }, timestamp: now },
      { id: 'ev-3', user_id: demoUserId, module: 'productivity', type: 'pomodoro_completed', description: 'Completed 25-minute Pomodoro session: Raft consensus state transitions', metadata: { duration: 25, tag: 'Study' }, timestamp: now },
      { id: 'ev-4', user_id: demoUserId, module: 'study', type: 'quiz_submitted', description: 'Scored 50% on Distributed Systems Quick Quiz (Weakness detected: Raft Consensus)', metadata: { score: 0.5, weakTopic: 'Raft Consensus' }, timestamp: now },
      { id: 'ev-5', user_id: demoUserId, module: 'productivity', type: 'habit_completed', description: 'Completed daily habit: Deep Work / Study 2 Hours (Streak: 8 days)', metadata: { habit: 'Deep Work', streak: 8 }, timestamp: now },
    ];

    // Daily Insight Record
    this.dailyInsights = [
      {
        id: 'ins-1',
        user_id: demoUserId,
        date: todayStr,
        summary: 'Peak productivity day with 75 minutes of deep focus logged. Exam readiness is at 78%, but Raft Consensus requires immediate active recall review. Budget remaining for the month is ₹2,000.',
        action_items: [
          { title: 'Complete 2 flashcard drills on Raft Consensus before 14:00', priority: 'P1', module: 'study' },
          { title: 'Maintain daily spending under ₹285 to preserve month-end runway', priority: 'P2', module: 'finance' },
          { title: 'Check in on Night Journaling habit to protect streak', priority: 'P3', module: 'productivity' },
        ],
        risk_factors: [
          { issue: 'Missed Night Review habit for 2 consecutive days', severity: 'low', remedy: 'Set automated 9 PM reminder' },
          { issue: 'High concentration of expenses on Education resources today', severity: 'medium', remedy: 'Throttle discretionary book purchases' },
        ],
        cross_module_analysis: 'Correlating your study sessions with calendar availability shows open high-focus slots between 08:00 and 09:45 AM. Budget velocity indicates ₹2,000 remaining with 7 days left.',
        health_score: 88.5,
        created_at: now,
      },
    ];
  }
}

export const localStore = new LocalDatastore();
