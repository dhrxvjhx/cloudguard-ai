import { Response } from 'express';
import * as scanService from '../services/scanService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// POST /api/v1/scans/run
export const runScan = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const scan = await scanService.runScan(tenantId);

        res.status(201).json({
            success: true,
            message: `Scan completed. ${scan.findingsCount} finding(s) detected across ${scan.resourcesScanned} resources.`,
            data: scan,
        });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Scan failed';
        res.status(500).json({ success: false, message });
    }
};

// GET /api/v1/scans/:scanId
export const getScan = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const { scanId } = req.params;
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const scan = await scanService.getScanById(scanId, tenantId);
        res.status(200).json({ success: true, data: scan });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch scan';
        const status = message.includes('not found') ? 404 : 500;
        res.status(status).json({ success: false, message });
    }
};