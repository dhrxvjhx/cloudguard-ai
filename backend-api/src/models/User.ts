import mongoose, { Document, Schema } from 'mongoose';

export type UserRole = 'admin' | 'viewer';

export interface IUser extends Document {
    email: string;
    passwordHash: string;
    tenantId: mongoose.Types.ObjectId;
    role: UserRole;
    createdAt: Date;
}

const UserSchema = new Schema<IUser>(
    {
        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true,
        },
        passwordHash: {
            type: String,
            required: true,
        },
        tenantId: {
            type: Schema.Types.ObjectId,
            ref: 'Tenant',
            required: true,
        },
        role: {
            type: String,
            enum: ['admin', 'viewer'],
            default: 'admin',
        },
    },
    { timestamps: true }
);

const User = mongoose.model<IUser>('User', UserSchema);
export default User;