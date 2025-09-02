import { Router } from 'express';
import { documentController } from '../controllers/documentController';
import { asyncHandler } from '../middleware/errorHandler';

const router = Router();

router.get('/', asyncHandler(documentController.getDocuments));

export default router;