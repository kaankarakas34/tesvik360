import { Router } from 'express';
import { questionController } from '../controllers/questionController';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.get('/', asyncHandler(questionController.getQuestions));
router.put('/:id/answer', asyncHandler(questionController.answerQuestion));

export default router;