import Tenant, { ITenant } from '../models/Tenant';

export const createTenant = async (name: string): Promise<ITenant> => {
    const existing = await Tenant.findOne({ name });
    if (existing) {
        throw new Error('A tenant with this name already exists');
    }

    const tenant = await Tenant.create({ name });
    return tenant;
};

export const getTenantById = async (
    tenantId: string,
    requestingTenantId: string
): Promise<ITenant> => {
    // Enforce tenant isolation — users can only access their own tenant
    if (tenantId !== requestingTenantId) {
        throw new Error('Access denied');
    }

    const tenant = await Tenant.findById(tenantId);
    if (!tenant) {
        throw new Error('Tenant not found');
    }

    return tenant;
};