import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    Authorization: 'Bearer demo-token',
  },
});

export const setAuthToken = (token: string | null) => {
  if (token) {
    apiClient.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  } else {
    apiClient.defaults.headers.common['Authorization'] = 'Bearer demo-token';
  }
};

// System Health & Integration Readiness
export const getHealthStatus = () => apiClient.get('/health').then((r) => r.data);

// Intelligence API
export const getDashboardData = () => apiClient.get('/intelligence/dashboard').then((r) => r.data);
export const triggerDailyInsight = () => apiClient.post('/intelligence/generate-daily-insight').then((r) => r.data);
export const getEvents = (module?: string) =>
  apiClient.get(`/intelligence/events${module ? `?module=${module}` : ''}`).then((r) => r.data);

// Orchestrator & AI Chat API
export const queryOrchestrator = (prompt: string) =>
  apiClient.post('/orchestrator/query', { prompt }).then((r) => r.data);
export const getMemories = () => apiClient.get('/orchestrator/memory').then((r) => r.data);
export const saveMemory = (key: string, value: string, category?: string) =>
  apiClient.post('/orchestrator/memory', { key, value, category }).then((r) => r.data);

// Finance API
export const getFinanceOverview = () => apiClient.get('/finance/overview').then((r) => r.data);
export const getExpenses = () => apiClient.get('/finance/expenses').then((r) => r.data);
export const addExpense = (data: any) => apiClient.post('/finance/expenses', data).then((r) => r.data);
export const deleteExpense = (id: string) => apiClient.delete(`/finance/expenses/${id}`).then((r) => r.data);
export const getIncome = () => apiClient.get('/finance/income').then((r) => r.data);
export const addIncome = (data: any) => apiClient.post('/finance/income', data).then((r) => r.data);
export const getSubscriptions = () => apiClient.get('/finance/subscriptions').then((r) => r.data);
export const addSubscription = (data: any) => apiClient.post('/finance/subscriptions', data).then((r) => r.data);
export const getBudgets = () => apiClient.get('/finance/budgets').then((r) => r.data);
export const setBudget = (data: any) => apiClient.post('/finance/budgets', data).then((r) => r.data);
export const getSpendingForecast = () => apiClient.get('/finance/forecast').then((r) => r.data);
export const getSpendingAnomalies = () => apiClient.get('/finance/anomalies').then((r) => r.data);

// Study API
export const uploadStudyMaterial = (formData: FormData) =>
  apiClient.post('/study/upload', formData, { headers: { 'Content-Type': 'multipart/form-data' } }).then((r) => r.data);
export const getStudyMaterials = () => apiClient.get('/study/materials').then((r) => r.data);
export const getFlashcards = () => apiClient.get('/study/flashcards').then((r) => r.data);
export const reviewFlashcard = (id: string, quality: string) =>
  apiClient.post(`/study/flashcards/${id}/review`, { quality }).then((r) => r.data);
export const getMCQs = () => apiClient.get('/study/mcqs').then((r) => r.data);
export const submitQuizAnswer = (mcqId: string, selectedIndex: number) =>
  apiClient.post('/study/quiz-submit', { mcqId, selectedIndex }).then((r) => r.data);
export const getStudyAnalytics = () => apiClient.get('/study/analytics').then((r) => r.data);
export const getStudySchedule = () => apiClient.get('/study/schedule').then((r) => r.data);

// Projects API
export const getProjects = () => apiClient.get('/projects').then((r) => r.data);
export const createProject = (data: any) => apiClient.post('/projects', data).then((r) => r.data);
export const getIssues = (projectId?: string) =>
  apiClient.get(`/projects/issues${projectId ? `?projectId=${projectId}` : ''}`).then((r) => r.data);
export const createIssue = (data: any) => apiClient.post('/projects/issues', data).then((r) => r.data);
export const toggleIssueState = (id: string) => apiClient.patch(`/projects/issues/${id}/toggle`).then((r) => r.data);
export const getGithubRepos = () => apiClient.get('/projects/repos').then((r) => r.data);
export const syncGithubRepo = (repoFullName: string, projectId?: string) =>
  apiClient.post('/projects/repos/sync', { repoFullName, projectId }).then((r) => r.data);
export const breakdownGoalWithAI = (goal: string, projectId?: string) =>
  apiClient.post('/projects/breakdown-goal', { goal, projectId }).then((r) => r.data);
export const getProjectVelocity = (projectId: string) =>
  apiClient.get(`/projects/${projectId}/velocity`).then((r) => r.data);

// Productivity API
export const getProductivityOverview = () => apiClient.get('/productivity/overview').then((r) => r.data);
export const getTasks = () => apiClient.get('/productivity/tasks').then((r) => r.data);
export const createTask = (data: any) => apiClient.post('/productivity/tasks', data).then((r) => r.data);
export const updateTask = (id: string, updates: any) => apiClient.patch(`/productivity/tasks/${id}`, updates).then((r) => r.data);
export const toggleTaskComplete = (id: string) => apiClient.patch(`/productivity/tasks/${id}`, { status: 'completed' }).then((r) => r.data);
export const prioritizeTasks = () => apiClient.post('/productivity/tasks/prioritize').then((r) => r.data);
export const prioritizeTasksWithAI = () => apiClient.post('/productivity/tasks/prioritize').then((r) => r.data);
export const getHabits = () => apiClient.get('/productivity/habits').then((r) => r.data);
export const createHabit = (data: any) => apiClient.post('/productivity/habits', data).then((r) => r.data);
export const checkinHabit = (id: string) => apiClient.post(`/productivity/habits/${id}/checkin`).then((r) => r.data);
export const logPomodoroSession = (data: any) => apiClient.post('/productivity/pomodoro', data).then((r) => r.data);
export const getPomodoroSessions = () => apiClient.get('/productivity/pomodoro').then((r) => r.data);
export const getCalendarEvents = (start?: string, end?: string) =>
  apiClient.get(`/productivity/calendar${start ? `?start=${start}&end=${end}` : ''}`).then((r) => r.data);
export const createCalendarEvent = (data: any) => apiClient.post('/productivity/calendar', data).then((r) => r.data);
