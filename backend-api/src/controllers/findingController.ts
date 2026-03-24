import { Response } from 'express';
import * as findingService from '../services/findingService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// GET /api/v1/findings
export const getFindings = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        // Optional query filters: ?severity=critical&resourceType=S3_BUCKET&scanId=xxx
        const { severity, resourceType, scanId } = req.query as Record<string, string>;

        const findings = await findingService.getFindingsByTenant(tenantId, {
            severity,
            resourceType,
            scanId,
        });

        res.status(200).json({
            success: true,
            count: findings.length,
            data: findings,
        });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch findings';
        res.status(500).json({ success: false, message });
    }
};

// GET /api/v1/findings/:id
export const getFinding = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const { id } = req.params;
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const finding = await findingService.getFindingById(id, tenantId);
        res.status(200).json({ success: true, data: finding });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch finding';
        const status = message.includes('not found') ? 404 : 500;
        res.status(status).json({ success: false, message });
    }
};