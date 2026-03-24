import { Response } from 'express';
import * as policyEngineService from '../services/policyEngineService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// GET /api/v1/compliance/summary
export const getComplianceSummary = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const summary = await policyEngineService.evaluateCompliance(tenantId);
        res.status(200).json({ success: true, data: summary });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to evaluate compliance';
        res.status(500).json({ success: false, message });
    }
};

// GET /api/v1/compliance/violations
export const getViolations = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const violations = await policyEngineService.getViolations(tenantId);
        res.status(200).json({ success: true, count: violations.length, data: violations });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch violations';
        res.status(500).json({ success: false, message });
    }
};

// GET /api/v1/compliance/scan-history
export const getScanHistory = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const history = await policyEngineService.getScanHistory(tenantId);
        res.status(200).json({ success: true, count: history.length, data: history });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch scan history';
        res.status(500).json({ success: false, message });
    }
};