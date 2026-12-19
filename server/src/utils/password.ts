import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';

function derive(password: string, salt: string) {
    return new Promise<Buffer>((resolve, reject) => {
        scrypt(password, salt, 64, { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
            (error, key) => error ? reject(error) : resolve(key));
    });
}

export async function hashPassword(password: string) {
    const salt = randomBytes(16).toString('hex');
    const key = await derive(password, salt);
    return salt + ':' + key.toString('hex');
}

export async function matchesPassword(password: string, hash?: string) {
    const [salt, value] = (hash || '').split(':');
    const key = await derive(password, salt || 'unknown');
    const expected = Buffer.from(value || '', 'hex');
    return expected.length === key.length && timingSafeEqual(expected, key);
}
