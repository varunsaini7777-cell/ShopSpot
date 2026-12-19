import { randomBytes } from 'node:crypto';

const configured = process.env.JWT_SECRET;
if (process.env.NODE_ENV === 'production' && (!configured || configured.length < 32)) {
    throw new Error('Set JWT_SECRET to a strong random secret of at least 32 characters');
}

export const JWT_SECRET = configured && configured.length >= 32
    ? configured : randomBytes(32).toString('hex');
