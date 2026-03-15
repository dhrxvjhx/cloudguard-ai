import { Router } from 'express';
import { createPolicy, getPolicies, deletePolicy } from '../controllers/policyController';
import { protect, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// POST /api/v1/policies  (admin only)
router.post('/', protect, requireAdmin, createPolicy);

// GET /api/v1/policies  (any authenticated user)
router.get('/', protect, getPolicies);

// DELETE /api/v1/policies/:id  (admin only)
router.delete('/:id', protect, requireAdmin, deletePolicy);

export default router;