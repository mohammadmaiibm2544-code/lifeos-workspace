import { Router } from 'express';
import { IntelligenceController } from './intelligence.controller.js';

const router = Router();

router.get('/dashboard', IntelligenceController.getDashboard);
router.post('/generate-daily-insight', IntelligenceController.triggerDailyInsight);
router.get('/events', IntelligenceController.getEvents);

export const intelligenceRoutes = router;
