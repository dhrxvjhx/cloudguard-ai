import { Router } from 'express';
import {
    getComplianceSummary,
    getViolations,
    getScanHistory,
} from '../controllers/policyEngineController';
import { protect } from '../middleware/authMiddleware';

const router = Router();

// GET /api/v1/compliance/summary
router.get('/summary', protect, getComplianceSummary);

// GET /api/v1/compliance/violations
router.get('/violations', protect, getViolations);

// GET /api/v1/compliance/scan-history
router.get('/scan-history', protect, getScanHistory);

export default router;