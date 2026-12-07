import { Router } from 'express';
import multer from 'multer';
import { StudyController } from './study.controller.js';

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit for free tier protection
  },
});

const router = Router();

router.post('/upload', upload.single('file'), StudyController.uploadPdf);
router.get('/materials', StudyController.getMaterials);
router.get('/flashcards', StudyController.getFlashcards);
router.post('/flashcards/:id/review', StudyController.reviewFlashcard);
router.get('/mcqs', StudyController.getMCQs);
router.post('/quiz-submit', StudyController.submitQuizAnswer);
router.get('/analytics', StudyController.getAnalytics);
router.get('/schedule', StudyController.getSchedule);

export const studyRoutes = router;
