import mongoose from 'mongoose';
import Scan, { IScan } from '../models/Scan';
import Finding from '../models/Finding';
import Policy from '../models/Policy';

// Mock cloud resources that the scanner will evaluate
const MOCK_RESOURCES = [
    { resourceId: 'arn:aws:s3:::my-public-bucket', resourceType: 'S3_BUCKET' },
    { resourceId: 'arn:aws:iam::123456789:user/admin-user', resourceType: 'IAM_USER' },
    { resourceId: 'arn:aws:rds:us-east-1:123456789:db/prod-db', resourceType: 'RDS_INSTANCE' },
    { resourceId: 'arn:aws:ec2:us-east-1:123456789:security-group/sg-001', resourceType: 'SECURITY_GROUP' },
    { resourceId: 'arn:aws:iam::123456789:user/dev-user', resourceType: 'IAM_USER' },
    { resourceId: 'arn:aws:s3:::internal-logs-bucket', resourceType: 'S3_BUCKET' },
    { resourceId: 'arn:aws:ec2:us-east-1:123456789:security-group/sg-002', resourceType: 'SECURITY_GROUP' },
    { resourceId: 'arn:aws:rds:us-east-1:123456789:db/staging-db', resourceType: 'RDS_INSTANCE' },
];

// Maps resource types to matching policy rule types
const RESOURCE_POLICY_MAP: Record<string, string[]> = {
    S3_BUCKET: ['S3_PUBLIC'],
    IAM_USER: ['IAM_ADMIN', 'MFA_DISABLED'],
    SECURITY_GROUP: ['OPEN_SECURITY_GROUP'],
    RDS_INSTANCE: ['PUBLIC_RDS'],
};

export const runScan = async (tenantId: string): Promise<IScan> => {
    // Create scan record with pending status
    const scan = await Scan.create({
        tenantId: new mongoose.Types.ObjectId(tenantId),
        status: 'running',
    });

    try {
        // Fetch all policies for this tenant
        const policies = await Policy.find({ tenantId });

        if (policies.length === 0) {
            scan.status = 'completed';
            scan.resourcesScanned = MOCK_RESOURCES.length;
            scan.findingsCount = 0;
            scan.completedAt = new Date();
            await scan.save();
            return scan;
        }

        const findings = [];

        // Evaluate each mock resource against tenant policies
        for (const resource of MOCK_RESOURCES) {
            const applicableRuleTypes = RESOURCE_POLICY_MAP[resource.resourceType] || [];

            for (const policy of policies) {
                if (applicableRuleTypes.includes(policy.ruleType)) {
                    // 70% chance of a violation per matching policy (realistic mock behaviour)
                    if (Math.random() < 0.7) {
                        findings.push({
                            tenantId: new mongoose.Types.ObjectId(tenantId),
                            scanId: scan._id,
                            resourceId: resource.resourceId,
                            resourceType: resource.resourceType,
                            policyId: policy._id,
                            severity: policy.severity,
                            anomalyScore: 0, // will be populated by AI service in Phase 3
                            riskScore: 0,    // will be populated by AI service in Phase 3
                        });
                    }
                }
            }
        }

        // Bulk insert all findings
        if (findings.length > 0) {
            await Finding.insertMany(findings);
        }

        // Mark scan as completed
        scan.status = 'completed';
        scan.resourcesScanned = MOCK_RESOURCES.length;
        scan.findingsCount = findings.length;
        scan.completedAt = new Date();
        await scan.save();

        return scan;
    } catch (error) {
        scan.status = 'failed';
        await scan.save();
        throw error;
    }
};

export const getScanById = async (
    scanId: string,
    tenantId: string
): Promise<IScan> => {
    const scan = await Scan.findOne({
        _id: new mongoose.Types.ObjectId(scanId),
        tenantId,
    });

    if (!scan) {
        throw new Error('Scan not found or does not belong to your tenant');
    }

    return scan;
};