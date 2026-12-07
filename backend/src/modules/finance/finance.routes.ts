import { Router } from 'express';
import { FinanceController } from './finance.controller.js';

const router = Router();

router.get('/overview', FinanceController.getOverview);
router.get('/expenses', FinanceController.getExpenses);
router.post('/expenses', FinanceController.addExpense);
router.delete('/expenses/:id', FinanceController.deleteExpense);

router.get('/income', FinanceController.getIncome);
router.post('/income', FinanceController.addIncome);

router.get('/subscriptions', FinanceController.getSubscriptions);
router.post('/subscriptions', FinanceController.addSubscription);

router.get('/budgets', FinanceController.getBudgets);
router.post('/budgets', FinanceController.setBudget);

router.get('/forecast', FinanceController.getForecast);
router.get('/anomalies', FinanceController.getAnomalies);

export const financeRoutes = router;
