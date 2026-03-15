import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

export interface AuthenticatedRequest extends Request {
    user?: {
        userId: string;
        tenantId: string;
        role: string;
    };
}

export const protect = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): void => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(401).json({ success: false, message: 'Not authorized. No token provided.' });
        return;
    }

    const token = authHeader.split(' ')[1];

    try {
        const secret = process.env.JWT_SECRET;
        if (!secret) throw new Error('JWT_SECRET not configured');

        const decoded = jwt.verify(token, secret) as {
            userId: string;
            tenantId: string;
            role: string;
        };

        req.user = decoded;
        next();
    } catch {
        res.status(401).json({ success: false, message: 'Not authorized. Invalid token.' });
    }
};

export const requireAdmin = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
): void => {
    if (req.user?.role !== 'admin') {
        res.status(403).json({ success: false, message: 'Admin access required.' });
        return;
    }
    next();
};