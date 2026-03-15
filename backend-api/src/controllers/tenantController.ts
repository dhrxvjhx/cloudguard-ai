import { Response } from 'express';
import * as tenantService from '../services/tenantService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// POST /api/v1/tenants
export const createTenant = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const { name } = req.body;

        if (!name) {
            res.status(400).json({ success: false, message: 'Tenant name is required' });
            return;
        }

        const tenant = await tenantService.createTenant(name);
        res.status(201).json({ success: true, data: tenant });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to create tenant';
        const status = message.includes('already exists') ? 409 : 500;
        res.status(status).json({ success: false, message });
    }
};

// GET /api/v1/tenants/:id
export const getTenant = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const requestingTenantId = req.user?.tenantId;

        if (!requestingTenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const tenant = await tenantService.getTenantById(id, requestingTenantId);
        res.status(200).json({ success: true, data: tenant });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch tenant';
        const status =
            message.includes('Access denied') ? 403 :
                message.includes('not found') ? 404 : 500;
        res.status(status).json({ success: false, message });
    }
};