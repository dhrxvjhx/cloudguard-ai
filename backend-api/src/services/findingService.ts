import mongoose from 'mongoose';
import Finding, { IFinding } from '../models/Finding';

export const getFindingsByTenant = async (
    tenantId: string,
    filters: {
        severity?: string;
        resourceType?: string;
        scanId?: string;
    }
): Promise<IFinding[]> => {
    const query: Record<string, unknown> = { tenantId };

    if (filters.severity) query.severity = filters.severity;
    if (filters.resourceType) query.resourceType = filters.resourceType;
    if (filters.scanId) query.scanId = new mongoose.Types.ObjectId(filters.scanId);

    return Finding.find(query)
        .populate('policyId', 'name ruleType severity')
        .sort({ createdAt: -1 });
};

export const getFindingById = async (
    findingId: string,
    tenantId: string
): Promise<IFinding> => {
    const finding = await Finding.findOne({
        _id: new mongoose.Types.ObjectId(findingId),
        tenantId,
    }).populate('policyId', 'name ruleType severity');

    if (!finding) {
        throw new Error('Finding not found or does not belong to your tenant');
    }

    return finding;
};