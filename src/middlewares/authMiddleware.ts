import { Request, Response, NextFunction } from 'express';
import * as jsonwebtoken from 'jsonwebtoken';
import { AppError } from '../utils/AppError';
import { users } from '../utils/db';
import { User } from '../types';

declare global {
    namespace Express {
        interface Request {
            user?: User;
        }
    }
}


// Kullanıcının kimliğini, JavaScript'in erişemediği (HttpOnly) çerezinden (req.cookies.jwt) okur
export const protect = (req: Request, res: Response, next: NextFunction) => {
    try {
        let token = req.cookies.jwt;

        if (!token && req.headers.authorization?.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return next(new AppError('Yetkisiz işlem', 401));
        }

        const decoded = jsonwebtoken.verify(token, process.env.JWT_SECRET as string) as { id: number, role: string };
        const currentUser = users.find(u => u.id === decoded.id);

        if (!currentUser) {
            return next(new AppError('Geçersiz kullanıcı', 401));
        }

        req.user = currentUser;
        next();
    } catch (error) {
        return next(new AppError('Geçersiz token', 401));
    }
};


export const restrictTo = (...roles: string[]) => {
    return (req: Request, res: Response, next: NextFunction) => {
        if (!req.user || !roles.includes(req.user.role)) {
            return next(new AppError('Yetkiniz yok', 403));
        }
        next();
    };
};
