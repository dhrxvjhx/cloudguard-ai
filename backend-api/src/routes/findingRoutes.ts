import { Router } from 'express';
import { getFindings, getFinding } from '../controllers/findingController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// GET /api/v1/findings  (supports ?severity=&resourceType=&scanId= filters)
router.get('/', protect, getFindings);

// GET /api/v1/findings/:id
router.get('/:id', protect, getFinding);

export default router;