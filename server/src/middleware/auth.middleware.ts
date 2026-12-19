import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/user.model';
import { User as UserInterface } from '../types/types';
import { demoStore, isDemoMode } from '../utils/demoStore';

interface RequestWithUser extends Request {
    user?: UserInterface;
}

import { JWT_SECRET } from '../config/session';

export const authenticateUser = async (req: RequestWithUser, res: Response, next: NextFunction) => {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({ message: 'No token provided' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET) as jwt.JwtPayload & { userId?: string };

        if (!decoded.userId) {
            return res.status(401).json({ message: 'Invalid token' });
        }

        if (isDemoMode) {
            const user = demoStore.users.find((item) => item._id === decoded.userId);
            if (!user) {
                return res.status(401).json({ message: 'User not found' });
            }

            req.user = user as unknown as UserInterface;
            return next();
        }

        const user = await User.findById(decoded.userId);
        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        req.user = user as unknown as UserInterface;
        next();
    } catch (error) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

export const adminOnly = (req: RequestWithUser, res: Response, next: NextFunction) => {
    if (req.user?.role !== 'admin') {
        return res.status(403).json({ message: 'Unauthorized , Admin Only Route' });
    }

    next();
};
