import { Router } from 'express';
import { OrchestratorController } from './orchestrator.controller.js';

const router = Router();

router.post('/query', OrchestratorController.query);
router.get('/memory', OrchestratorController.getMemories);
router.post('/memory', OrchestratorController.saveMemory);

export const orchestratorRoutes = router;
