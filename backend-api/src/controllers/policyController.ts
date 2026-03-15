import { Response } from 'express';
import * as policyService from '../services/policyService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';
import { PolicySeverity } from '../models/Policy';

const VALID_SEVERITIES: PolicySeverity[] = ['low', 'medium', 'high', 'critical'];
const VALID_RULE_TYPES = ['S3_PUBLIC', 'IAM_ADMIN', 'MFA_DISABLED', 'OPEN_SECURITY_GROUP', 'PUBLIC_RDS'];

// POST /api/v1/policies
export const createPolicy = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const { name, ruleType, severity } = req.body;
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        if (!name || !ruleType || !severity) {
            res.status(400).json({
                success: false,
                message: 'name, ruleType, and severity are required',
            });
            return;
        }

        if (!VALID_SEVERITIES.includes(severity)) {
            res.status(400).json({
                success: false,
                message: `severity must be one of: ${VALID_SEVERITIES.join(', ')}`,
            });
            return;
        }

        if (!VALID_RULE_TYPES.includes(ruleType)) {
            res.status(400).json({
                success: false,
                message: `ruleType must be one of: ${VALID_RULE_TYPES.join(', ')}`,
            });
            return;
        }

        const policy = await policyService.createPolicy({ tenantId, name, ruleType, severity });
        res.status(201).json({ success: true, data: policy });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to create policy';
        const status = message.includes('already exists') ? 409 : 500;
        res.status(status).json({ success: false, message });
    }
};

// GET /api/v1/policies
export const getPolicies = async (
    req: AuthenticatedRequest,
    res: Response
): Promise<void> => {
    try {
        const tenantId = req.user?.tenantId;

        if (!tenantId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const policies = await policyService.getPoliciesByTenant(tenantId);
        res.status(200).json({ success: true, count: policies.length, data: policies });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch policies';
        res.status(500).json({ success: false, message });
    }
};

// DELETE /api/v1/policies/:id
export const deletePolicy = async (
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

        await policyService.deletePolicyById(id, tenantId);
        res.status(200).json({ success: true, message: 'Policy deleted successfully' });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to delete policy';
        const status = message.includes('not found') ? 404 : 500;
        res.status(status).json({ success: false, message });
    }
};