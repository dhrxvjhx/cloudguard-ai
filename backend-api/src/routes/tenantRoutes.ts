import { Router } from 'express';
import { createTenant, getTenant } from '../controllers/tenantController';
import { protect, requireAdmin } from '../middleware/authMiddleware';

const router = Router();

// POST /api/v1/tenants  (admin only)
router.post('/', protect, requireAdmin, createTenant);

// GET /api/v1/tenants/:id  (any authenticated user)
router.get('/:id', protect, getTenant);

export default router;