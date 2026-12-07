import cron from 'node-cron';
import { localStore } from '../db/localStore.js';
import { IntelligenceService } from '../modules/intelligence/intelligence.service.js';

export function initializeScheduledJobs() {
  console.log('[Scheduler] Initializing autonomous background jobs...');

  // Run every day at 06:00 AM (or every hour in dev mode for freshness)
  cron.schedule('0 6 * * *', async () => {
    console.log('[Cron Job] Executing Daily Intelligence Insight Synthesizer...');
    for (const user of localStore.users) {
      try {
        await IntelligenceService.generateDailyInsight(user.id);
        console.log(`[Cron Job] Successfully generated daily briefing for user ${user.id}`);
      } catch (err: any) {
        console.error(`[Cron Job Error] Failed generating daily insight for ${user.id}:`, err.message);
      }
    }
  });

  console.log('[Scheduler] Daily Insight Cron scheduled at 06:00 AM.');
}
