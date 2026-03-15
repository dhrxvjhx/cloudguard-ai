import mongoose from 'mongoose';
import Policy, { IPolicy, PolicySeverity } from '../models/Policy';

export interface CreatePolicyInput {
    tenantId: string;
    name: string;
    ruleType: string;
    severity: PolicySeverity;
}

export const createPolicy = async (input: CreatePolicyInput): Promise<IPolicy> => {
    const { tenantId, name, ruleType, severity } = input;

    // Prevent duplicate policy names within the same tenant
    const existing = await Policy.findOne({ tenantId, name });
    if (existing) {
        throw new Error('A policy with this name already exists for your tenant');
    }

    const policy = await Policy.create({ tenantId, name, ruleType, severity });
    return policy;
};

export const getPoliciesByTenant = async (tenantId: string): Promise<IPolicy[]> => {
    return Policy.find({ tenantId }).sort({ createdAt: -1 });
};

export const deletePolicyById = async (
    policyId: string,
    tenantId: string
): Promise<void> => {
    const policy = await Policy.findOne({
        _id: new mongoose.Types.ObjectId(policyId),
        tenantId,
    });

    if (!policy) {
        throw new Error('Policy not found or does not belong to your tenant');
    }

    await policy.deleteOne();
};