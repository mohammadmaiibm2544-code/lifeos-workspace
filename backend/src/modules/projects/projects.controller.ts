import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.js';
import { ProjectsService } from './projects.service.js';

export class ProjectsController {
  public static async getProjects(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProjectsService.getProjects(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async createProject(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProjectsService.createProject(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async getIssues(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const projectId = req.query.projectId as string | undefined;
      const data = await ProjectsService.getIssues(userId, projectId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async createIssue(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProjectsService.createIssue(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async toggleIssueState(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const data = await ProjectsService.toggleIssueState(userId, id);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getRepos(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProjectsService.getRepos(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async syncGithubRepo(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { repoFullName, projectId } = req.body;
      if (!repoFullName) return res.status(400).json({ error: 'repoFullName is required' });
      const data = await ProjectsService.syncGithubRepo(userId, repoFullName, projectId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async breakdownGoal(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { goal, projectId } = req.body;
      if (!goal) return res.status(400).json({ error: 'goal description is required' });
      const data = await ProjectsService.breakdownGoalWithAI(userId, goal, projectId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getVelocity(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { projectId } = req.params;
      const data = await ProjectsService.calculateVelocity(userId, projectId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
