import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import User, { IUser } from '../models/User';
import Tenant from '../models/Tenant';

const SALT_ROUNDS = 12;

function getJwtSecret(): string {
    const secret = process.env.JWT_SECRET;
    if (!secret) throw new Error('JWT_SECRET is not defined');
    return secret;
}

export interface RegisterInput {
    email: string;
    password: string;
    organizationName: string;
}

export interface LoginInput {
    email: string;
    password: string;
}

export interface AuthPayload {
    token: string;
    user: {
        id: string;
        email: string;
        role: string;
        tenantId: string;
    };
}

export const registerUser = async (input: RegisterInput): Promise<AuthPayload> => {
    const { email, password, organizationName } = input;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
        throw new Error('A user with this email already exists');
    }

    const tenant = await Tenant.create({ name: organizationName });
    const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
        email,
        passwordHash,
        tenantId: tenant._id,
        role: 'admin',
    });

    const token = jwt.sign(
        { userId: user._id, tenantId: tenant._id, role: user.role },
        getJwtSecret(),
        { expiresIn: '7d' }
    );

    return {
        token,
        user: {
            id: (user._id as mongoose.Types.ObjectId).toString(),
            email: user.email,
            role: user.role,
            tenantId: (tenant._id as mongoose.Types.ObjectId).toString(),
        },
    };
};

export const loginUser = async (input: LoginInput): Promise<AuthPayload> => {
    const { email, password } = input;

    const user = await User.findOne({ email });
    if (!user) {
        throw new Error('Invalid email or password');
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
        throw new Error('Invalid email or password');
    }

    const token = jwt.sign(
        { userId: user._id, tenantId: user.tenantId, role: user.role },
        getJwtSecret(),
        { expiresIn: '7d' }
    );

    return {
        token,
        user: {
            id: (user._id as mongoose.Types.ObjectId).toString(),
            email: user.email,
            role: user.role,
            tenantId: user.tenantId.toString(),
        },
    };
};

export const getUserById = async (userId: string): Promise<IUser> => {
    const user = await User.findById(userId).select('-passwordHash');
    if (!user) {
        throw new Error('User not found');
    }
    return user;
};