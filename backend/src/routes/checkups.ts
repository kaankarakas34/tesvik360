import { Router } from 'express';
import { checkupController } from '../controllers/checkupController';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.get('/', asyncHandler(checkupController.getCheckups));

export default router;