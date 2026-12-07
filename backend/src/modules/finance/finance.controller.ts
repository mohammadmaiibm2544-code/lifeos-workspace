import { Response } from 'express';
import { AuthenticatedRequest } from '../../middleware/auth.js';
import { FinanceService } from './finance.service.js';

export class FinanceController {
  public static async getOverview(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.getOverview(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getExpenses(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.getExpenses(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async addExpense(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.addExpense(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async deleteExpense(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const success = await FinanceService.deleteExpense(userId, req.params.id);
      res.json({ success });
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getIncome(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.getIncome(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async addIncome(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.addIncome(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async getSubscriptions(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.getSubscriptions(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async addSubscription(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.addSubscription(userId, req.body);
      res.status(201).json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async getBudgets(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.getBudgets(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async setBudget(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const { category, monthly_limit, month_year } = req.body;
      const data = await FinanceService.setBudget(userId, category, monthly_limit, month_year);
      res.json(data);
    } catch (err: any) {
      res.status(400).json({ error: err.message });
    }
  }

  public static async getForecast(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.getForecast(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }

  public static async getAnomalies(req: AuthenticatedRequest, res: Response) {
    try {
      const userId = req.user!.id;
      const data = await FinanceService.getAnomalies(userId);
      res.json(data);
    } catch (err: any) {
      res.status(500).json({ error: err.message });
    }
  }
}
