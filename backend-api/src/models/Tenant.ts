import mongoose, { Document, Schema } from 'mongoose';

export interface ITenant extends Document {
    name: string;
    createdAt: Date;
}

const TenantSchema = new Schema<ITenant>(
    {
        name: {
            type: String,
            required: true,
            trim: true,
        },
    },
    { timestamps: true }
);

const Tenant = mongoose.model<ITenant>('Tenant', TenantSchema);
export default Tenant;