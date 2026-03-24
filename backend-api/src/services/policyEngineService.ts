import Finding from '../models/Finding';
import Policy from '../models/Policy';
import Scan from '../models/Scan';

export interface ComplianceSummary {
    totalFindings: number;
    bySeverity: Record<string, number>;
    byResourceType: Record<string, number>;
    byPolicy: { policyName: string; ruleType: string; count: number }[];
    complianceScore: number;
}

export interface ViolationResult {
    resourceId: string;
    resourceType: string;
    policyName: string;
    ruleType: string;
    severity: string;
}

// Evaluate all findings for a tenant and return a compliance summary
export const evaluateCompliance = async (
    tenantId: string
): Promise<ComplianceSummary> => {
    const findings = await Finding.find({ tenantId }).populate('policyId', 'name ruleType');

    const bySeverity: Record<string, number> = {
        low: 0,
        medium: 0,
        high: 0,
        critical: 0,
    };

    const byResourceType: Record<string, number> = {};
    const policyMap: Record<string, { policyName: string; ruleType: string; count: number }> = {};

    for (const finding of findings) {
        // Count by severity
        if (bySeverity[finding.severity] !== undefined) {
            bySeverity[finding.severity]++;
        }

        // Count by resource type
        byResourceType[finding.resourceType] = (byResourceType[finding.resourceType] || 0) + 1;

        // Count by policy
        const policy = finding.policyId as unknown as { _id: string; name: string; ruleType: string };
        if (policy && policy._id) {
            const key = policy._id.toString();
            if (!policyMap[key]) {
                policyMap[key] = { policyName: policy.name, ruleType: policy.ruleType, count: 0 };
            }
            policyMap[key].count++;
        }
    }

    const totalPolicies = await Policy.countDocuments({ tenantId });
    const totalFindings = findings.length;

    // Compliance score: starts at 100, deducted by weighted severity findings
    const severityWeights: Record<string, number> = {
        low: 1,
        medium: 3,
        high: 7,
        critical: 15,
    };

    let deduction = 0;
    for (const [severity, count] of Object.entries(bySeverity)) {
        deduction += count * (severityWeights[severity] || 1);
    }

    const complianceScore = Math.max(0, Math.min(100, 100 - deduction));

    return {
        totalFindings,
        bySeverity,
        byResourceType,
        byPolicy: Object.values(policyMap),
        complianceScore: Math.round(complianceScore),
    };
};

// Get all violations in a human-readable format
export const getViolations = async (tenantId: string): Promise<ViolationResult[]> => {
    const findings = await Finding.find({ tenantId }).populate('policyId', 'name ruleType');

    return findings.map((finding) => {
        const policy = finding.policyId as unknown as { name: string; ruleType: string };
        return {
            resourceId: finding.resourceId,
            resourceType: finding.resourceType,
            policyName: policy?.name || 'Unknown',
            ruleType: policy?.ruleType || 'Unknown',
            severity: finding.severity,
        };
    });
};

// Get scan history for a tenant
export const getScanHistory = async (tenantId: string) => {
    return Scan.find({ tenantId }).sort({ createdAt: -1 }).limit(20);
};