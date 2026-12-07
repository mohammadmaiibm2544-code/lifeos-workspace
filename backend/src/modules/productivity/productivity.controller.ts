import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.js';
import { ProductivityService } from './productivity.service.js';

export class ProductivityController {
  public static async getOverview(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.getOverview(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  // Tasks
  public static async getTasks(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.getTasks(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async createTask(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.createTask(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async updateTask(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const data = await ProductivityService.updateTask(userId, id, req.body);
      res.json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async prioritizeTasks(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.prioritizeTasksWithAI(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  // Habits
  public static async getHabits(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.getHabits(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async createHabit(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.createHabit(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async checkinHabit(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const data = await ProductivityService.checkinHabit(userId, id);
      res.json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // Pomodoro
  public static async logPomodoro(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.logPomodoro(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  // Calendar
  public static async getCalendarEvents(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { start, end } = req.query;
      const data = await ProductivityService.getCalendarEvents(
        userId,
        start as string | undefined,
        end as string | undefined
      );
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async createCalendarEvent(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await ProductivityService.createCalendarEvent(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
