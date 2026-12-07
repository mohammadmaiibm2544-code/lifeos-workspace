import { localStore, Expense, Income, Subscription, Budget } from '../../db/localStore.js';
import { EventService } from '../events/eventService.js';

export interface FinanceOverview {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  activeSubscriptionsCount: number;
  monthlySubscriptionCost: number;
  budgetUtilization: Array<{
    category: string;
    spent: number;
    limit: number;
    percentage: number;
  }>;
}

export interface SpendingForecast {
  currentMonthSpent: number;
  daysElapsed: number;
  daysInMonth: number;
  dailyBurnRate: number;
  projectedMonthEndSpend: number;
  budgetLimit: number;
  riskStatus: 'safe' | 'warning' | 'critical';
  runwayDailyBudgetRemaining: number;
}

export interface AnomalyAlert {
  expenseId: string;
  category: string;
  amount: number;
  averageCategoryAmount: number;
  deviationMultiplier: number;
  description: string;
  date: string;
  warning: string;
}

export class FinanceService {
  public static async getOverview(userId: string): Promise<FinanceOverview> {
    const expenses = localStore.expenses.filter((e) => e.user_id === userId);
    const income = localStore.income.filter((i) => i.user_id === userId);
    const subs = localStore.subscriptions.filter((s) => s.user_id === userId && s.status === 'active');
    const budgets = localStore.budgets.filter((b) => b.user_id === userId);

    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const totalIncome = income.reduce((sum, i) => sum + Number(i.amount), 0);
    const monthlySubscriptionCost = subs.reduce((sum, s) => {
      if (s.billing_cycle === 'yearly') return sum + Number(s.amount) / 12;
      if (s.billing_cycle === 'weekly') return sum + Number(s.amount) * 4;
      return sum + Number(s.amount);
    }, 0);

    const categorySpentMap: Record<string, number> = {};
    for (const exp of expenses) {
      categorySpentMap[exp.category] = (categorySpentMap[exp.category] || 0) + Number(exp.amount);
    }

    const budgetUtilization = budgets.map((b) => {
      const spent = categorySpentMap[b.category] || 0;
      const limit = Number(b.monthly_limit);
      return {
        category: b.category,
        spent,
        limit,
        percentage: limit > 0 ? Math.round((spent / limit) * 100) : 0,
      };
    });

    return {
      totalIncome,
      totalExpenses,
      netSavings: totalIncome - totalExpenses,
      activeSubscriptionsCount: subs.length,
      monthlySubscriptionCost: Math.round(monthlySubscriptionCost),
      budgetUtilization,
    };
  }

  public static async getExpenses(userId: string): Promise<Expense[]> {
    return localStore.expenses.filter((e) => e.user_id === userId);
  }

  public static async addExpense(
    userId: string,
    data: Omit<Expense, 'id' | 'user_id' | 'created_at'>
  ): Promise<Expense> {
    const newExpense: Expense = {
      id: `exp-${Date.now()}`,
      user_id: userId,
      amount: Number(data.amount),
      category: data.category,
      description: data.description,
      date: data.date || new Date().toISOString().split('T')[0],
      payment_method: data.payment_method || 'Card',
      is_recurring: Boolean(data.is_recurring),
      created_at: new Date().toISOString(),
    };

    localStore.expenses.unshift(newExpense);

    await EventService.logEvent(
      userId,
      'finance',
      'expense_logged',
      `Logged ₹${newExpense.amount} for ${newExpense.description} (${newExpense.category})`,
      { expenseId: newExpense.id, amount: newExpense.amount, category: newExpense.category }
    );

    return newExpense;
  }

  public static async deleteExpense(userId: string, id: string): Promise<boolean> {
    const idx = localStore.expenses.findIndex((e) => e.user_id === userId && e.id === id);
    if (idx >= 0) {
      localStore.expenses.splice(idx, 1);
      return true;
    }
    return false;
  }

  public static async getIncome(userId: string): Promise<Income[]> {
    return localStore.income.filter((i) => i.user_id === userId);
  }

  public static async addIncome(
    userId: string,
    data: Omit<Income, 'id' | 'user_id' | 'created_at'>
  ): Promise<Income> {
    const newIncome: Income = {
      id: `inc-${Date.now()}`,
      user_id: userId,
      amount: Number(data.amount),
      source: data.source,
      description: data.description,
      date: data.date || new Date().toISOString().split('T')[0],
      is_recurring: Boolean(data.is_recurring),
      created_at: new Date().toISOString(),
    };

    localStore.income.unshift(newIncome);

    await EventService.logEvent(
      userId,
      'finance',
      'income_logged',
      `Received income of ₹${newIncome.amount} from ${newIncome.source}`,
      { incomeId: newIncome.id, amount: newIncome.amount, source: newIncome.source }
    );

    return newIncome;
  }

  public static async getSubscriptions(userId: string): Promise<Subscription[]> {
    return localStore.subscriptions.filter((s) => s.user_id === userId);
  }

  public static async addSubscription(
    userId: string,
    data: Omit<Subscription, 'id' | 'user_id' | 'created_at'>
  ): Promise<Subscription> {
    const newSub: Subscription = {
      id: `sub-${Date.now()}`,
      user_id: userId,
      name: data.name,
      amount: Number(data.amount),
      billing_cycle: data.billing_cycle || 'monthly',
      next_billing_date: data.next_billing_date,
      category: data.category || 'Software',
      status: data.status || 'active',
      created_at: new Date().toISOString(),
    };

    localStore.subscriptions.push(newSub);
    return newSub;
  }

  public static async getBudgets(userId: string): Promise<Budget[]> {
    return localStore.budgets.filter((b) => b.user_id === userId);
  }

  public static async setBudget(
    userId: string,
    category: string,
    monthlyLimit: number,
    monthYear?: string
  ): Promise<Budget> {
    const my = monthYear || new Date().toISOString().substring(0, 7);
    const existing = localStore.budgets.find(
      (b) => b.user_id === userId && b.category === category && b.month_year === my
    );

    if (existing) {
      existing.monthly_limit = Number(monthlyLimit);
      return existing;
    }

    const newBudget: Budget = {
      id: `bud-${Date.now()}`,
      user_id: userId,
      category,
      monthly_limit: Number(monthlyLimit),
      month_year: my,
      created_at: new Date().toISOString(),
    };
    localStore.budgets.push(newBudget);
    return newBudget;
  }

  public static async getForecast(userId: string): Promise<SpendingForecast> {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth();
    const daysInMonth = new Date(currentYear, currentMonth + 1, 0).getDate();
    const daysElapsed = Math.max(1, now.getDate());
    const daysRemaining = Math.max(1, daysInMonth - daysElapsed);

    const expenses = localStore.expenses.filter((e) => e.user_id === userId);
    const currentMonthSpent = expenses.reduce((sum, e) => sum + Number(e.amount), 0);

    const budgets = localStore.budgets.filter((b) => b.user_id === userId);
    const totalBudget = budgets.reduce((sum, b) => sum + Number(b.monthly_limit), 0) || 12000;

    const dailyBurnRate = currentMonthSpent / daysElapsed;
    const projectedMonthEndSpend = Math.round(currentMonthSpent + dailyBurnRate * daysRemaining);

    const remainingBudget = Math.max(0, totalBudget - currentMonthSpent);
    const runwayDailyBudgetRemaining = Math.round(remainingBudget / daysRemaining);

    let riskStatus: SpendingForecast['riskStatus'] = 'safe';
    if (projectedMonthEndSpend > totalBudget * 1.15) {
      riskStatus = 'critical';
    } else if (projectedMonthEndSpend > totalBudget) {
      riskStatus = 'warning';
    }

    return {
      currentMonthSpent,
      daysElapsed,
      daysInMonth,
      dailyBurnRate: Math.round(dailyBurnRate),
      projectedMonthEndSpend,
      budgetLimit: totalBudget,
      riskStatus,
      runwayDailyBudgetRemaining,
    };
  }

  public static async getAnomalies(userId: string): Promise<AnomalyAlert[]> {
    const expenses = localStore.expenses.filter((e) => e.user_id === userId);
    if (expenses.length < 3) return [];

    const categoryStats: Record<string, { total: number; count: number; amounts: number[] }> = {};
    for (const exp of expenses) {
      if (!categoryStats[exp.category]) {
        categoryStats[exp.category] = { total: 0, count: 0, amounts: [] };
      }
      categoryStats[exp.category].total += Number(exp.amount);
      categoryStats[exp.category].count += 1;
      categoryStats[exp.category].amounts.push(Number(exp.amount));
    }

    const anomalies: AnomalyAlert[] = [];
    for (const exp of expenses) {
      const stat = categoryStats[exp.category];
      if (stat.count >= 2) {
        const avg = stat.total / stat.count;
        if (exp.amount > avg * 2.2 && exp.amount > 500) {
          anomalies.push({
            expenseId: exp.id,
            category: exp.category,
            amount: exp.amount,
            averageCategoryAmount: Math.round(avg),
            deviationMultiplier: Number((exp.amount / avg).toFixed(1)),
            description: exp.description,
            date: exp.date,
            warning: `Expense ₹${exp.amount} for "${exp.description}" is ${Number((exp.amount / avg).toFixed(1))}x higher than average ${exp.category} spending (avg ₹${Math.round(avg)}).`,
          });
        }
      }
    }

    return anomalies;
  }
}
