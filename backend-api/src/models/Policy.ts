import mongoose, { Document, Schema } from 'mongoose';

export type PolicySeverity = 'low' | 'medium' | 'high' | 'critical';

export interface IPolicy extends Document {
    tenantId: mongoose.Types.ObjectId;
    name: string;
    ruleType: string;
    severity: PolicySeverity;
    createdAt: Date;
}

const PolicySchema = new Schema<IPolicy>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true,
        },
        name: {
            type: String,
            required: true,
            trim: true,
        },
        ruleType: {
            type: String,
            required: true,
            trim: true,
        },
        severity: {
            type: String,
            enum: ['low', 'medium', 'high', 'critical'],
            required: true,
        },
    },
    { timestamps: true }
);

const Policy = mongoose.model<IPolicy>('Policy', PolicySchema);
export default Policy;