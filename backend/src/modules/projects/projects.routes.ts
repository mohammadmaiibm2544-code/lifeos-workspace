import { Router } from 'express';
import { ProjectsController } from './projects.controller.js';

const router = Router();

router.get('/', ProjectsController.getProjects);
router.post('/', ProjectsController.createProject);

router.get('/issues', ProjectsController.getIssues);
router.post('/issues', ProjectsController.createIssue);
router.patch('/issues/:id/toggle', ProjectsController.toggleIssueState);

router.get('/repos', ProjectsController.getRepos);
router.post('/repos/sync', ProjectsController.syncGithubRepo);

router.post('/breakdown-goal', ProjectsController.breakdownGoal);
router.get('/:projectId/velocity', ProjectsController.getVelocity);

export const projectsRoutes = router;
