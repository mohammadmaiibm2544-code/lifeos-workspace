import { Router } from 'express';
import { ProductivityController } from './productivity.controller.js';

const router = Router();

router.get('/overview', ProductivityController.getOverview);

// Tasks
router.get('/tasks', ProductivityController.getTasks);
router.post('/tasks', ProductivityController.createTask);
router.patch('/tasks/:id', ProductivityController.updateTask);
router.post('/tasks/prioritize', ProductivityController.prioritizeTasks);

// Habits
router.get('/habits', ProductivityController.getHabits);
router.post('/habits', ProductivityController.createHabit);
router.post('/habits/:id/checkin', ProductivityController.checkinHabit);

// Pomodoro
router.post('/pomodoro', ProductivityController.logPomodoro);

// Calendar
router.get('/calendar', ProductivityController.getCalendarEvents);
router.post('/calendar', ProductivityController.createCalendarEvent);

export const productivityRoutes = router;
