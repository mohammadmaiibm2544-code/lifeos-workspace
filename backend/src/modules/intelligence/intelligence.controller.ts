import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.js';
import { IntelligenceService } from './intelligence.service.js';
import { EventService } from '../events/eventService.js';

export class IntelligenceController {
  public static async getDashboard(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await IntelligenceService.getDashboardData(userId);
      res.json(data);
    } catch (err: any) {
      console.error('[Intelligence Dashboard Error]:', err);
      res.status(500).json({ error: err.message });
    }
  }

  public static async triggerDailyInsight(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await IntelligenceService.generateDailyInsight(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getEvents(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { module, limit, since } = req.query;
      const data = await EventService.getEvents(userId, {
        module: module as string | undefined,
        limit: limit ? parseInt(limit as string, 10) : 50,
        since: since as string | undefined,
      });
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
