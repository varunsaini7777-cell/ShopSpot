import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import isEmail from 'validator/lib/isEmail';
import User, { IUser } from '../models/user.model';
import { asyncHandler } from '../utils/asyncHandler';
import { RequestWithUser } from '../types/types';
import { DemoUser, demoStore, isDemoMode } from '../utils/demoStore';
import { JWT_SECRET } from '../config/session';
import { hashPassword, matchesPassword } from '../utils/password';

const demoPasswords = new Map<string, string>();

function startSession(res: Response, user: IUser | DemoUser) {
    const token = jwt.sign({ userId: user._id.toString() }, JWT_SECRET, { expiresIn: '7d' });
    res.cookie('token', token, {
        httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production',
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    const { _id, uid, name, email, provider, gender, dob, photoURL, role } = user;
    return res.json({ success: true, user: { _id, uid, name, email, provider, gender, dob, photoURL, role } });
}

const normalize = (input: unknown) => typeof input === 'string' ? input.trim().toLowerCase() : '';
const validPassword = (input: unknown) => typeof input === 'string' && input.length >= 8 && input.length <= 128;

export const login = asyncHandler(async (req, res) => {
    const email = normalize(req.body.email);
    const { password } = req.body;
    if (!isEmail(email) || !validPassword(password)) {
        return res.status(400).json({ message: 'Enter a valid email and password' });
    }
    const user = isDemoMode ? demoStore.users.find(u => u.email === email)
        : await User.findOne({ email }).select('+passwordHash');
    const hash = isDemoMode ? demoPasswords.get(email) : (user as IUser)?.passwordHash;
    if (!await matchesPassword(password, hash) || !user) {
        return res.status(401).json({ message: 'Incorrect email or password' });
    }
    return startSession(res, user);
});

export const signup = asyncHandler(async (req, res) => {
    const email = normalize(req.body.email);
    const { password, name, gender, dob } = req.body;
    if (!isEmail(email) || !validPassword(password) || typeof name !== 'string' || !name.trim() ||
        name.length > 100 || !['male', 'female', 'other'].includes(gender) ||
        typeof dob !== 'string' || !Number.isFinite(Date.parse(dob)) || Date.parse(dob) > Date.now()) {
        return res.status(400).json({ message: 'Check your details and use an 8 to 128 character password' });
    }
    const passwordHash = await hashPassword(password);
    const profile = { uid: email, email, name: name.trim(), gender, dob, provider: 'local', role: 'user' as const };
    if (isDemoMode) {
        if (demoPasswords.has(email)) return res.status(409).json({ message: 'Email already registered' });
        const user = { ...profile, _id: demoStore.nextId() };
        demoPasswords.set(email, passwordHash);
        demoStore.users.push(user);
        return startSession(res, user);
    }
    const user = await User.create({ ...profile, passwordHash });
    return startSession(res, user);
});

export const getMe = asyncHandler(async (req: RequestWithUser, res: Response) => {
    if (req.user) {
        return res.status(200).json({ success: true, user: req.user });
    }

    return res.status(404).json({ message: 'User not found' });
});

export const logoutUser = asyncHandler(async (req: Request, res: Response) => {
    res.clearCookie('token');
    return res.status(200).json({ message: 'Logout successful' });
});

export const getAllUsers = asyncHandler(async (req, res) => {
    if (isDemoMode) {
        return res.status(200).json({ success: true, users: demoStore.users });
    }

    const users = await User.find();
    if (!users) {
        return res.status(404).json({ success: false, message: 'No users found' });
    }
    return res.status(200).json({ success: true, users });
});

export const getUser = asyncHandler(async (req, res) => {
    const { id } = req.params;

    if (isDemoMode) {
        const user = demoStore.users.find((u) => u._id === id);
        if (!user) {
            return res.status(404).json({ success: false, message: `No user found with id: ${id}` });
        }
        return res.status(200).json({ success: true, user });
    }

    const user = await User.findById(id);
    if (!user) {
        return res.status(404).json({ success: false, message: `No user found with id: ${id}` });
    }
    return res.status(200).json({ success: true, user });
});
