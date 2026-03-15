import mongoose, { Document, Schema } from 'mongoose';

export type ScanStatus = 'pending' | 'running' | 'completed' | 'failed';

export interface IScan extends Document {
    tenantId: mongoose.Types.ObjectId;
    status: ScanStatus;
    resourcesScanned: number;
    findingsCount: number;
    createdAt: Date;
    completedAt?: Date;
}

const ScanSchema = new Schema<IScan>(
    {
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true,
        },
        status: {
            type: String,
            enum: ['pending', 'running', 'completed', 'failed'],
            default: 'pending',
        },
        resourcesScanned: {
            type: Number,
            default: 0,
        },
        findingsCount: {
            type: Number,
            default: 0,
        },
        completedAt: {
            type: Date,
        },
    },
    { timestamps: true }
);

const Scan = mongoose.model<IScan>('Scan', ScanSchema);
export default Scan;