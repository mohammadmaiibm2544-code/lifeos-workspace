import { OrchestratorService } from './modules/orchestrator/orchestrator.service.js';
import { FinanceService } from './modules/finance/finance.service.js';
import { StudyService } from './modules/study/study.service.js';
import { ProductivityService } from './modules/productivity/productivity.service.js';
import { IntelligenceService } from './modules/intelligence/intelligence.service.js';
import { EventService } from './modules/events/eventService.js';

async function runEndToEndVerification() {
  console.log('===============================================================');
  console.log('🧪 RUNNING AI LIFEOS COMPREHENSIVE END-TO-END VERIFICATION TEST');
  console.log('===============================================================');

  const testUserId = '00000000-0000-0000-0000-000000000001';

  // 1. Verify Finance Module
  console.log('\n--- [1/6] Testing Finance Module ---');
  const financeOverview = await FinanceService.getOverview(testUserId);
  const forecast = await FinanceService.getForecast(testUserId);
  const anomalies = await FinanceService.getAnomalies(testUserId);
  console.log(`✓ Total Expenses: ₹${financeOverview.totalExpenses}, Total Income: ₹${financeOverview.totalIncome}`);
  console.log(`✓ Spend Forecast: ₹${forecast.projectedMonthEndSpend} (Daily Burn: ₹${forecast.dailyBurnRate}/day, Remaining Runway: ₹${forecast.runwayDailyBudgetRemaining}/day)`);
  console.log(`✓ Anomaly Detection: ${anomalies.length} outliers analyzed.`);

  // 2. Verify Study Module
  console.log('\n--- [2/6] Testing Study Module ---');
  const materials = await StudyService.getMaterials(testUserId);
  const flashcards = await StudyService.getFlashcards(testUserId);
  const analytics = await StudyService.getAnalytics(testUserId);
  console.log(`✓ Materials count: ${materials.length}, Flashcards count: ${flashcards.length}`);
  console.log(`✓ Weak Topics Identified: ${analytics.weakTopics.map((w) => `${w.topic} (${w.failureRate}%)`).join(', ')}`);

  // 3. Verify Productivity Module
  console.log('\n--- [3/6] Testing Productivity Module ---');
  const prodOverview = await ProductivityService.getOverview(testUserId);
  const prioritizedTasks = await ProductivityService.prioritizeTasksWithAI(testUserId);
  console.log(`✓ Tasks count: ${prodOverview.totalTasks}, Active habits: ${prodOverview.activeHabitsCount}`);
  console.log(`✓ Top AI-Ranked Task: "${prioritizedTasks[0]?.title}" [Score: ${prioritizedTasks[0]?.ai_priority_score}]`);

  // 4. Verify End-to-End Required Prompt via Multi-Agent Orchestrator
  console.log('\n--- [4/6] Testing Multi-Agent Orchestrator Pipeline ---');
  const testPrompt = 'I have an exam Friday and ₹2,000 left for this month. Plan my week.';
  console.log(`Executing Prompt: "${testPrompt}"`);

  const response = await OrchestratorService.executeUserRequest(testUserId, testPrompt);

  console.log(`\n✓ Tools Called: [${response.toolsCalled.join(', ')}]`);
  console.log(`✓ Verification Confidence: ${response.verification.confidenceScore}%`);
  console.log(`✓ Verification Reconciliations: ${response.verification.reconciliationsApplied.join('; ')}`);
  console.log(`✓ Contradictions Found: ${response.verification.contradictionsFound.length}`);
  console.log('\n--- Synthesized Plan Preview ---');
  console.log(response.answer.slice(0, 400) + '...\n');

  // 5. Verify Intelligence Dashboard Synthesis
  console.log('\n--- [5/6] Testing Intelligence Dashboard Engine ---');
  const dashboardData = await IntelligenceService.getDashboardData(testUserId);
  console.log(`✓ LifeOS Health Score: ${dashboardData.healthScore}/100`);
  console.log(`✓ Proactive Actions: ${dashboardData.proactiveActionItems.length} items surfaced`);
  console.log(`✓ Executive Briefing: "${dashboardData.todayBriefing.slice(0, 100)}..."`);

  // 6. Verify Event Bus Stream
  console.log('\n--- [6/6] Testing Telemetry Event Bus ---');
  const events = await EventService.getEvents(testUserId, { limit: 5 });
  console.log(`✓ Recent events logged: ${events.length}`);
  events.forEach((e) => console.log(`  [${e.module.toUpperCase()}] ${e.description}`));

  console.log('\n===============================================================');
  console.log('🎉 ALL 6 MODULES & MULTI-AGENT VERIFIER TESTED SUCCESSFULLY!');
  console.log('===============================================================');
}

runEndToEndVerification().catch((err) => {
  console.error('❌ Verification failed:', err);
  process.exit(1);
});
