'use client';

import React, { useState, useEffect } from 'react';
import {
  Wallet,
  TrendingUp,
  Plus,
  Trash2,
  CreditCard,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Download,
  BarChart3,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  getFinanceOverview,
  getExpenses,
  addExpense,
  deleteExpense,
  getIncome,
  addIncome,
  getSubscriptions,
  addSubscription,
  getBudgets,
  setBudget,
  getSpendingForecast,
  getSpendingAnomalies,
} from '@/lib/api';
import {
  FinanceOverview,
  Expense,
  Income,
  Subscription,
  Budget,
  SpendingForecast,
  AnomalyAlert,
} from '@/lib/types';
import { useTheme } from '@/lib/themeContext';

export default function FinancePage() {
  const { activeTheme } = useTheme();
  const [overview, setOverview] = useState<FinanceOverview | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [income, setIncome] = useState<Income[]>([]);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [forecast, setForecast] = useState<SpendingForecast | null>(null);
  const [anomalies, setAnomalies] = useState<AnomalyAlert[]>([]);

  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddIncome, setShowAddIncome] = useState(false);
  const [showAddSub, setShowAddSub] = useState(false);
  const [showSetBudget, setShowSetBudget] = useState(false);

  const [expAmount, setExpAmount] = useState('');
  const [expCategory, setExpCategory] = useState('Food');
  const [expDesc, setExpDesc] = useState('');
  const [expMethod, setExpMethod] = useState('Card');

  const [incAmount, setIncAmount] = useState('');
  const [incSource, setIncSource] = useState('Salary');
  const [incDesc, setIncDesc] = useState('');

  const [subName, setSubName] = useState('');
  const [subAmount, setSubAmount] = useState('');
  const [subCycle, setSubCycle] = useState('monthly');
  const [subDate, setSubDate] = useState('');

  const [budCategory, setBudCategory] = useState('Food');
  const [budLimit, setBudLimit] = useState('');

  const fetchData = async () => {
    try {
      const [ov, exp, inc, sub, bud, fc, anom] = await Promise.all([
        getFinanceOverview(),
        getExpenses(),
        getIncome(),
        getSubscriptions(),
        getBudgets(),
        getSpendingForecast(),
        getSpendingAnomalies(),
      ]);
      if (ov) setOverview(ov);
      if (exp) setExpenses(exp);
      if (inc) setIncome(inc);
      if (sub) setSubscriptions(sub);
      if (bud) setBudgets(bud);
      if (fc) setForecast(fc);
      if (anom) setAnomalies(anom);
    } catch (err) {
      console.warn('Failed fetching finance data');
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!expAmount || !expDesc) return;
    try {
      await addExpense({
        amount: parseFloat(expAmount),
        category: expCategory,
        description: expDesc,
        payment_method: expMethod,
      });
      setExpAmount('');
      setExpDesc('');
      setShowAddExpense(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteExpense = async (id: string) => {
    try {
      await deleteExpense(id);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddIncome = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!incAmount || !incSource) return;
    try {
      await addIncome({
        amount: parseFloat(incAmount),
        source: incSource,
        description: incDesc,
      });
      setIncAmount('');
      setIncDesc('');
      setShowAddIncome(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddSubscription = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subName || !subAmount) return;
    try {
      await addSubscription({
        name: subName,
        amount: parseFloat(subAmount),
        billing_cycle: subCycle,
        next_billing_date: subDate || new Date().toISOString().split('T')[0],
      });
      setSubName('');
      setSubAmount('');
      setShowAddSub(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleSetBudget = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!budLimit) return;
    try {
      await setBudget({
        category: budCategory,
        monthly_limit: parseFloat(budLimit),
      });
      setBudLimit('');
      setShowSetBudget(false);
      await fetchData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleExportCSV = () => {
    const header = ['Date', 'Category', 'Description', 'Payment Method', 'Amount (INR)'];
    const rows = expenses.map((e) => [
      e.date,
      e.category,
      `"${(e.description || '').replace(/"/g, '""')}"`,
      e.payment_method,
      String(e.amount),
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `meridian-expenses-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const chartData =
    overview?.budgetUtilization?.map((b) => ({
      category: b.category,
      Spent: b.spent,
      Limit: b.limit,
    })) || [];

  return (
    <div className="space-y-7">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900">
            Finance & Budgets
          </h1>
          <p className="text-sm text-slate-500 mt-1.5">
            Cashflow tracking, monthly spend projections, charts, and CSV export.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setShowAddExpense(true)}
            className="flex items-center space-x-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-700 transition shadow-sm shadow-emerald-600/20"
          >
            <Plus className="h-4 w-4" />
            <span>Add Expense</span>
          </button>
          <button
            onClick={() => setShowAddIncome(true)}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Plus className="h-4 w-4 text-emerald-600" />
            <span>Add Income</span>
          </button>
          <button
            onClick={() => setShowSetBudget(true)}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition"
          >
            <Plus className="h-4 w-4 text-blue-600" />
            <span>Set Budget</span>
          </button>
          <button
            onClick={handleExportCSV}
            disabled={expenses.length === 0}
            className="flex items-center space-x-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 transition disabled:opacity-40"
          >
            <Download className="h-4 w-4 text-slate-600" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Anomaly Alert */}
      {anomalies.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-4 space-y-1.5">
          <div className="flex items-center space-x-2 text-amber-900 font-semibold text-sm">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            <span>Unusual Spending Detected ({anomalies.length})</span>
          </div>
          <div className="space-y-1">
            {anomalies.map((a, idx) => (
              <p key={idx} className="text-sm text-amber-900/90 leading-relaxed">
                {a.warning}
              </p>
            ))}
          </div>
        </div>
      )}

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="studio-card p-5 border-t-4 border-t-emerald-500">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Total Income</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <ArrowDownRight className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
            ₹{(overview?.totalIncome ?? 50000).toLocaleString()}
          </div>
          <p className="text-xs text-emerald-700 font-medium mt-1.5">Recorded inflows</p>
        </div>

        <div className="studio-card p-5 border-t-4 border-t-rose-500">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Total Expenses</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600">
              <ArrowUpRight className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
            ₹{(overview?.totalExpenses ?? 3770).toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">This month</p>
        </div>

        <div className="studio-card p-5 border-t-4 border-t-blue-500">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Net Savings</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <Wallet className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-blue-700 tabular-nums tracking-tight">
            ₹{(overview?.netSavings ?? 46230).toLocaleString()}
          </div>
          <p className="text-xs text-slate-500 mt-1.5">Monthly surplus</p>
        </div>

        <div className="studio-card p-5 border-t-4 border-t-violet-500">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm font-medium text-slate-500">Subscriptions</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <CreditCard className="h-4 w-4" />
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-900 tabular-nums tracking-tight">
            ₹{overview?.monthlySubscriptionCost ?? 1270}/mo
          </div>
          <p className="text-xs text-slate-500 mt-1.5">
            {overview?.activeSubscriptionsCount ?? 2} active services
          </p>
        </div>
      </div>

      {/* Spending vs Budget Chart + Forecast */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div className="flex items-center space-x-2">
              <BarChart3 className="h-4 w-4 text-emerald-600" />
              <h3 className="text-base font-semibold text-slate-900">Spending vs. Budget Limit</h3>
            </div>
            <span className="text-xs text-slate-400">By category (₹)</span>
          </div>

          <div className="h-60 w-full">
            {chartData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="category" tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 12, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #e2e8f0',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="Spent" fill={activeTheme.swatchPrimary} radius={[6, 6, 0, 0]} />
                  <Bar dataKey="Limit" fill="#cbd5e1" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex items-center justify-center text-sm text-slate-400">
                Add budgets to visualize spending vs limits.
              </div>
            )}
          </div>
        </div>

        {forecast && (
          <div className="studio-card p-6 space-y-5 flex flex-col justify-between">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
              <div className="flex items-center space-x-2.5">
                <TrendingUp className="h-4 w-4 text-emerald-600" />
                <h3 className="text-base font-semibold text-slate-900">Monthly Spend Projection</h3>
              </div>
              <span className="rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold uppercase text-emerald-700 border border-emerald-200">
                {forecast.riskStatus} runway
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3.5">
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Daily Burn Rate</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                  ₹{forecast.dailyBurnRate}/day
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Projected Month-End</p>
                <p className="text-xl font-bold text-amber-600 mt-1 tabular-nums">
                  ₹{forecast.projectedMonthEndSpend.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Budget Limit</p>
                <p className="text-xl font-bold text-slate-900 mt-1 tabular-nums">
                  ₹{forecast.budgetLimit.toLocaleString()}
                </p>
              </div>
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs text-slate-500 font-medium">Safe Daily Pace</p>
                <p className="text-xl font-bold text-emerald-600 mt-1 tabular-nums">
                  ₹{forecast.runwayDailyBudgetRemaining}/day
                </p>
              </div>
            </div>

            <p className="text-sm text-slate-600 leading-relaxed border-l-4 border-emerald-600 pl-4 py-1.5 bg-emerald-50/30 rounded-r-lg">
              Keeping daily discretionary spend below <strong className="text-slate-900">₹{forecast.runwayDailyBudgetRemaining}</strong> keeps you within your monthly ceiling.
            </p>
          </div>
        )}
      </div>

      {/* Transactions & Budgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 studio-card p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <h3 className="text-base font-semibold text-slate-900">Recent Transactions</h3>
            <span className="text-xs text-slate-400 tabular-nums">{expenses.length} entries</span>
          </div>

          <div className="divide-y divide-slate-100 max-h-96 overflow-y-auto">
            {expenses.map((exp) => (
              <div key={exp.id} className="flex items-center justify-between py-3 text-sm">
                <div className="flex items-center space-x-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700 font-semibold text-xs border border-emerald-200">
                    {exp.category[0]}
                  </div>
                  <div>
                    <p className="font-medium text-slate-800">{exp.description}</p>
                    <p className="text-xs text-slate-500">
                      {exp.category} · {exp.payment_method} · {exp.date}
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <span className="text-sm font-semibold text-rose-600 tabular-nums">-₹{exp.amount}</span>
                  <button
                    onClick={() => handleDeleteExpense(exp.id)}
                    className="text-slate-400 hover:text-rose-600 transition p-1"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div className="studio-card p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">Category Budgets</h3>
              <button
                onClick={() => setShowSetBudget(true)}
                className="text-xs text-blue-600 font-medium hover:underline"
              >
                + Adjust
              </button>
            </div>

            <div className="space-y-3.5">
              {overview?.budgetUtilization?.map((b, idx) => (
                <div key={idx} className="space-y-1.5 text-sm">
                  <div className="flex justify-between text-slate-700">
                    <span className="font-medium">{b.category}</span>
                    <span className="text-xs text-slate-500 tabular-nums">
                      ₹{b.spent} / ₹{b.limit} ({b.percentage}%)
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className={`h-full rounded-full transition-all ${
                        b.percentage > 90 ? 'bg-rose-500' : b.percentage > 70 ? 'bg-amber-500' : 'bg-emerald-500'
                      }`}
                      style={{ width: `${Math.min(100, b.percentage)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="studio-card p-6 space-y-3.5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-semibold text-slate-900">Subscriptions</h3>
              <button
                onClick={() => setShowAddSub(true)}
                className="text-xs text-blue-600 font-medium hover:underline"
              >
                + Add
              </button>
            </div>

            <div className="space-y-2.5">
              {subscriptions.map((sub) => (
                <div
                  key={sub.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-slate-800">{sub.name}</p>
                    <p className="text-xs text-slate-500">Renews {sub.next_billing_date}</p>
                  </div>
                  <span className="font-semibold text-slate-800 tabular-nums">
                    ₹{sub.amount}/{sub.billing_cycle === 'monthly' ? 'mo' : 'yr'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showAddExpense && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Log Expense</h3>
            <form onSubmit={handleAddExpense} className="space-y-3.5 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="450"
                  value={expAmount}
                  onChange={(e) => setExpAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none focus:border-emerald-600"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Category</label>
                <select
                  value={expCategory}
                  onChange={(e) => setExpCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                >
                  <option>Food</option>
                  <option>Transit</option>
                  <option>Education</option>
                  <option>Rent</option>
                  <option>Software</option>
                  <option>Entertainment</option>
                  <option>Health</option>
                  <option>Other</option>
                </select>
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Description</label>
                <input
                  type="text"
                  required
                  placeholder="Grocery market purchase"
                  value={expDesc}
                  onChange={(e) => setExpDesc(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Payment Method</label>
                <select
                  value={expMethod}
                  onChange={(e) => setExpMethod(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                >
                  <option>UPI</option>
                  <option>Card</option>
                  <option>Bank</option>
                  <option>Cash</option>
                </select>
              </div>
              <div className="flex justify-end space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddExpense(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddIncome && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Log Income</h3>
            <form onSubmit={handleAddIncome} className="space-y-3.5 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="25000"
                  value={incAmount}
                  onChange={(e) => setIncAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Source</label>
                <input
                  type="text"
                  required
                  placeholder="Freelance Project Milestone"
                  value={incSource}
                  onChange={(e) => setIncSource(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddIncome(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl theme-btn-primary font-medium"
                >
                  Save Income
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showAddSub && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Add Subscription</h3>
            <form onSubmit={handleAddSubscription} className="space-y-3.5 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Service Name</label>
                <input
                  type="text"
                  required
                  placeholder="Spotify / Notion"
                  value={subName}
                  onChange={(e) => setSubName(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Amount (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="199"
                  value={subAmount}
                  onChange={(e) => setSubAmount(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddSub(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl theme-btn-primary font-medium"
                >
                  Save
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showSetBudget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4 backdrop-blur-[2px]">
          <div className="w-full max-w-md studio-card p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Set Monthly Budget</h3>
            <form onSubmit={handleSetBudget} className="space-y-3.5 text-sm">
              <div>
                <label className="text-slate-600 font-medium block mb-1">Category</label>
                <select
                  value={budCategory}
                  onChange={(e) => setBudCategory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                >
                  <option>Food</option>
                  <option>Transit</option>
                  <option>Education</option>
                  <option>Rent</option>
                  <option>Software</option>
                  <option>Entertainment</option>
                </select>
              </div>
              <div>
                <label className="text-slate-600 font-medium block mb-1">Monthly Limit (₹)</label>
                <input
                  type="number"
                  required
                  placeholder="5000"
                  value={budLimit}
                  onChange={(e) => setBudLimit(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-900 focus:outline-none"
                />
              </div>
              <div className="flex justify-end space-x-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowSetBudget(false)}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl theme-btn-primary font-medium"
                >
                  Save Budget
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
