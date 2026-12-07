import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.js';
import { StudyService } from './study.service.js';

export class StudyController {
  public static async uploadPdf(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const file = req.file;
      const title = req.body.title || (file ? file.originalname.replace(/\.[^/.]+$/, '') : 'Study Notes');

      let rawText = req.body.text || '';
      let fileName = file?.originalname;
      let fileSize = file?.size;

      if (file && file.buffer) {
        rawText = await StudyService.parsePdfBuffer(file.buffer);
      }

      if (!rawText || rawText.trim().length === 0) {
        return res.status(400).json({ error: 'No text content provided or extracted from file' });
      }

      const result = await StudyService.processMaterial(userId, title, rawText, fileName, fileSize);
      res.status(201).json(result);
    } catch (err: any) {
      console.error('[StudyController Error]:', err);
      res.status(500).json({ error: err.message });
    }
  }

  public static async getMaterials(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await StudyService.getMaterials(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getFlashcards(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await StudyService.getFlashcards(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async reviewFlashcard(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { id } = req.params;
      const { quality } = req.body;
      const data = await StudyService.reviewFlashcard(userId, id, quality);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getMCQs(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await StudyService.getMCQs(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async submitQuizAnswer(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { mcqId, selectedIndex } = req.body;
      const data = await StudyService.submitQuizAnswer(userId, mcqId, selectedIndex);
      res.json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async getAnalytics(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await StudyService.getAnalytics(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getSchedule(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await StudyService.generateStudySchedule(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
