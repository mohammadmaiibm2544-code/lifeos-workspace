import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.js';
import { OrchestratorService } from './orchestrator.service.js';
import { MemoryService } from '../memory/memoryService.js';

export class OrchestratorController {
  public static async query(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { prompt } = req.body;
      if (!prompt) {
        return res.status(400).json({ error: 'Prompt is required' });
      }

      const result = await OrchestratorService.executeUserRequest(userId, prompt);
      res.json(result);
    } catch (err: any) {
      console.error('[Orchestrator Controller Error]:', err);
      res.status(500).json({ error: err.message });
    }
  }

  public static async getMemories(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await MemoryService.getMemories(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async saveMemory(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { key, value, category } = req.body;
      const data = await MemoryService.setMemory(userId, key, value, category);
      res.json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }
}
