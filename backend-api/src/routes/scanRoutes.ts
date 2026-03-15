import { Router } from 'express';
import { runScan, getScan } from '../controllers/scanController';
import { protect, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// POST /api/v1/scans/run  (admin only)
router.post('/run', protect, requireAdmin, runScan);

// GET /api/v1/scans/:scanId  (any authenticated user)
router.get('/:scanId', protect, getScan);

export default router;