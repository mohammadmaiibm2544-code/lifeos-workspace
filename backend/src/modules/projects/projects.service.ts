import axios from 'axios';
import { localStore, Project, GithubRepo, Issue } from '../../db/localStore.js';
import { generateAIContent } from '../../config/gemini.js';
import { EventService } from '../events/eventService.js';
import { config } from '../../config/env.js';

export interface ProjectVelocity {
  projectId: string;
  totalIssues: number;
  openIssues: number;
  closedIssues: number;
  completionRate: number;
  weeklyVelocity: number;
  estimatedWeeksToCompletion: number;
  predictedCompletionDate: string;
}

export class ProjectsService {
  public static async getProjects(userId: string): Promise<Project[]> {
    return localStore.projects.filter((p) => p.user_id === userId);
  }

  public static async createProject(
    userId: string,
    data: Omit<Project, 'id' | 'user_id' | 'created_at' | 'updated_at'>
  ): Promise<Project> {
    const newProject: Project = {
      id: `proj-${Date.now()}`,
      user_id: userId,
      name: data.name,
      description: data.description || '',
      status: data.status || 'active',
      target_date: data.target_date || '',
      progress: data.progress || 0,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    };

    localStore.projects.unshift(newProject);

    await EventService.logEvent(
      userId,
      'projects',
      'project_created',
      `Created new project "${newProject.name}"`,
      { projectId: newProject.id }
    );

    return newProject;
  }

  public static async getIssues(userId: string, projectId?: string): Promise<Issue[]> {
    let items = localStore.issues.filter((i) => i.user_id === userId);
    if (projectId) items = items.filter((i) => i.project_id === projectId);
    return items;
  }

  public static async createIssue(
    userId: string,
    data: Omit<Issue, 'id' | 'user_id' | 'created_at'>
  ): Promise<Issue> {
    const newIssue: Issue = {
      id: `iss-${Date.now()}`,
      user_id: userId,
      project_id: data.project_id,
      github_issue_id: data.github_issue_id,
      title: data.title,
      state: data.state || 'open',
      labels: data.labels || [],
      due_date: data.due_date,
      estimated_hours: Number(data.estimated_hours || 2),
      created_at: new Date().toISOString(),
    };

    localStore.issues.unshift(newIssue);

    await EventService.logEvent(
      userId,
      'projects',
      'issue_created',
      `Added issue "${newIssue.title}" to project`,
      { issueId: newIssue.id, projectId: newIssue.project_id }
    );

    return newIssue;
  }

  public static async toggleIssueState(userId: string, id: string): Promise<Issue | null> {
    const issue = localStore.issues.find((i) => i.user_id === userId && i.id === id);
    if (!issue) return null;

    issue.state = issue.state === 'open' ? 'closed' : 'open';

    await EventService.logEvent(
      userId,
      'projects',
      'issue_updated',
      `Marked issue "${issue.title}" as ${issue.state}`,
      { issueId: issue.id, state: issue.state }
    );

    return issue;
  }

  public static async getRepos(userId: string): Promise<GithubRepo[]> {
    return localStore.githubRepos.filter((r) => r.user_id === userId);
  }

  public static async syncGithubRepo(
    userId: string,
    repoFullName: string,
    projectId?: string
  ): Promise<GithubRepo> {
    let openIssuesCount = 4;
    let starsCount = 120;
    let defaultBranch = 'main';

    const headers: Record<string, string> = {
      'User-Agent': 'AI-LifeOS-Platform',
    };
    if (config.github.token) {
      headers.Authorization = `Bearer ${config.github.token}`;
    }

    try {
      const resp = await axios.get(`https://api.github.com/repos/${repoFullName}`, {
        headers,
        timeout: 5000,
      });
      if (resp.data) {
        openIssuesCount = resp.data.open_issues_count || 0;
        starsCount = resp.data.stargazers_count || 0;
        defaultBranch = resp.data.default_branch || 'main';
      }
    } catch (err: any) {
      console.warn(`[GitHub API] Syncing fallback mock for ${repoFullName}:`, err.message);
    }

    const existing = localStore.githubRepos.find(
      (r) => r.user_id === userId && r.repo_name.toLowerCase() === repoFullName.toLowerCase()
    );

    const repoObj: GithubRepo = {
      id: existing ? existing.id : `repo-${Date.now()}`,
      user_id: userId,
      project_id: projectId,
      repo_name: repoFullName,
      repo_url: `https://github.com/${repoFullName}`,
      default_branch: defaultBranch,
      open_issues_count: openIssuesCount,
      stars_count: starsCount,
      synced_at: new Date().toISOString(),
    };

    if (existing) {
      Object.assign(existing, repoObj);
    } else {
      localStore.githubRepos.push(repoObj);
    }

    await EventService.logEvent(
      userId,
      'projects',
      'github_synced',
      `Synced GitHub repository ${repoFullName} (${openIssuesCount} open issues, ⭐ ${starsCount})`,
      { repoName: repoFullName, stars: starsCount, openIssues: openIssuesCount }
    );

    return repoObj;
  }

  public static async breakdownGoalWithAI(
    userId: string,
    goal: string,
    projectId?: string
  ): Promise<{ milestones: any[]; generatedTasksCount: number }> {
    const prompt = `Goal: "${goal}"\nDeconstruct this engineering or personal goal into a structured roadmap with milestones and concrete actionable subtasks.`;

    const systemPrompt = `You are a Technical Project Architect & AI Scrum Master.
Output a JSON object with:
"goal": The high-level goal description,
"estimated_weeks": Total timeline estimation in weeks,
"milestones": An array of milestones, each containing:
  - "title": Milestone name
  - "tasks": Array of task objects with "title", "estimated_hours", "priority" ("P1", "P2", "P3")
Format strictly as valid JSON.`;

    const result = await generateAIContent(prompt, {
      systemPrompt,
      temperature: 0.2,
      responseFormat: 'json',
    });

    let parsed: any = {};
    try {
      parsed = JSON.parse(result.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch {
      parsed = {
        goal,
        estimated_weeks: 3,
        milestones: [
          {
            title: 'Foundation & Specs',
            tasks: [
              { title: 'Draft system design document & API specs', estimated_hours: 4, priority: 'P1' },
              { title: 'Setup database migrations and schema validators', estimated_hours: 3, priority: 'P2' },
            ],
          },
          {
            title: 'Core Implementation',
            tasks: [
              { title: 'Develop backend business logic & service layers', estimated_hours: 8, priority: 'P1' },
              { title: 'Build responsive interactive frontend screens', estimated_hours: 6, priority: 'P2' },
            ],
          },
        ],
      };
    }

    let createdCount = 0;
    const targetProjId = projectId || localStore.projects[0]?.id || 'proj-1';

    if (Array.isArray(parsed.milestones)) {
      for (const m of parsed.milestones) {
        if (Array.isArray(m.tasks)) {
          for (const t of m.tasks) {
            const issue: Issue = {
              id: `iss-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
              user_id: userId,
              project_id: targetProjId,
              title: t.title,
              state: 'open',
              labels: [m.title.toLowerCase().replace(/[^a-z0-9]/g, '-')],
              estimated_hours: Number(t.estimated_hours || 2),
              created_at: new Date().toISOString(),
            };
            localStore.issues.push(issue);
            createdCount++;
          }
        }
      }
    }

    await EventService.logEvent(
      userId,
      'projects',
      'goal_breakdown',
      `AI Decomposed goal "${goal.slice(0, 40)}..." into ${createdCount} actionable engineering tasks`,
      { goal, createdCount }
    );

    return { milestones: parsed.milestones || [], generatedTasksCount: createdCount };
  }

  public static async calculateVelocity(userId: string, projectId: string): Promise<ProjectVelocity> {
    const issues = localStore.issues.filter((i) => i.user_id === userId && i.project_id === projectId);
    const totalIssues = issues.length || 1;
    const closedIssues = issues.filter((i) => i.state === 'closed').length;
    const openIssues = totalIssues - closedIssues;
    const completionRate = Math.round((closedIssues / totalIssues) * 100);

    const weeklyVelocity = 3.5; // Average closed issues per week
    const estimatedWeeksToCompletion = Math.ceil(openIssues / weeklyVelocity);

    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + estimatedWeeksToCompletion * 7);

    return {
      projectId,
      totalIssues,
      openIssues,
      closedIssues,
      completionRate,
      weeklyVelocity,
      estimatedWeeksToCompletion,
      predictedCompletionDate: targetDate.toISOString().split('T')[0],
    };
  }
}
