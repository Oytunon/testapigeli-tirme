import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';


export const globalErrorHandler = (
    err: any,
    req: Request,
    res: Response,
    next: NextFunction
) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';

    console.error(`[ERROR]: ${err.message}`);

    if (err instanceof AppError) {
        return res.status(err.statusCode).json({
            status: err.status,
            message: err.message,
        });
    }

    return res.status(500).json({
        status: 'error',
        message: 'Sunucu hatası',
        detail: err.message
    });
};
