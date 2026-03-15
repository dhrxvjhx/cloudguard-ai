import { Request, Response } from 'express';
import * as authService from '../services/authService';
import { AuthenticatedRequest } from '../middleware/authMiddleware';

// POST /api/v1/auth/register
export const register = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password, organizationName } = req.body;

        if (!email || !password || !organizationName) {
            res.status(400).json({
                success: false,
                message: 'email, password, and organizationName are required',
            });
            return;
        }

        if (password.length < 8) {
            res.status(400).json({
                success: false,
                message: 'Password must be at least 8 characters',
            });
            return;
        }

        const result = await authService.registerUser({ email, password, organizationName });
        res.status(201).json({ success: true, data: result });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Registration failed';
        const status = message.includes('already exists') ? 409 : 500;
        res.status(status).json({ success: false, message });
    }
};

// POST /api/v1/auth/login
export const login = async (req: Request, res: Response): Promise<void> => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            res.status(400).json({ success: false, message: 'email and password are required' });
            return;
        }

        const result = await authService.loginUser({ email, password });
        res.status(200).json({ success: true, data: result });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Login failed';
        const status = message.includes('Invalid') ? 401 : 500;
        res.status(status).json({ success: false, message });
    }
};

// GET /api/v1/auth/me
export const getMe = async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
        const userId = req.user?.userId;
        if (!userId) {
            res.status(401).json({ success: false, message: 'Not authorized' });
            return;
        }

        const user = await authService.getUserById(userId);
        res.status(200).json({ success: true, data: user });
    } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Failed to fetch user';
        res.status(500).json({ success: false, message });
    }
};