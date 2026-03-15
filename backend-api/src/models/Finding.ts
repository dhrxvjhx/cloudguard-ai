import mongoose, { Document, Schema } from 'mongoose';

export interface IFinding extends Document {
    tenantId: mongoose.Types.ObjectId;
    scanId: mongoose.Types.ObjectId;
    resourceId: string;
    resourceType: string;
    policyId: mongoose.Types.ObjectId;
    severity: string;
    anomalyScore: number;
    riskScore: number;
    createdAt: Date;
}

const FindingSchema = new Schema<IFinding>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true,
        },
        scanId: {
            type: Schema.Types.ObjectId,
            ref: 'Scan',
            required: true,
        },
        resourceId: {
            type: String,
            required: true,
        },
        resourceType: {
            type: String,
            required: true,
        },
        policyId: {
            type: Schema.Types.ObjectId,
            ref: 'Policy',
            required: true,
        },
        severity: {
            type: String,
            enum: ['low', 'medium', 'high', 'critical'],
            required: true,
        },
        anomalyScore: {
            type: Number,
            default: 0,
        },
        riskScore: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

const Finding = mongoose.model<IFinding>('Finding', FindingSchema);
export default Finding;