import { ErrorRequestHandler } from 'express';

export class ApiError extends Error {
    constructor(public statusCode: number, message: string) {
        super(message);
    }
}

export const apiErrorMiddleware: ErrorRequestHandler = (err, req, res, next) => {
    if (res.headersSent) return next(err);
    if (err instanceof ApiError) return res.status(err.statusCode).json({ success: false, message: err.message });
    if (err.code === 11000) return res.status(409).json({ success: false, message: 'Already exists' });
    if (['CastError', 'ValidationError'].includes(err.name) || err.status === 400)
        return res.status(400).json({ success: false, message: 'Invalid request' });
    if (err.status === 413) return res.status(413).json({ success: false, message: 'Request too large' });
    console.error(req.method, req.path, err.name);
    return res.status(500).json({ success: false, message: 'Internal server error' });
};
