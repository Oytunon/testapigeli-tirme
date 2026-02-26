import { Request, Response, NextFunction } from 'express';
import bcrypt from 'bcryptjs';
import * as jsonwebtoken from 'jsonwebtoken';
import { users, refreshTokens } from '../utils/db';
import { AppError } from '../utils/AppError';

// JWT'leri LocalStorage yerine XSS korumalı HttpOnly Cookie'lere yerleştiriyoruz
const setAuthCookies = (res: Response, token: string, refreshToken: string) => {
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict' as const,
    };

    res.cookie('jwt', token, {
        ...cookieOptions,
        expires: new Date(Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRES_IN || '1') * 24 * 60 * 60 * 1000)
    });

    res.cookie('refreshToken', refreshToken, {
        ...cookieOptions,
        expires: new Date(Date.now() + parseInt(process.env.JWT_REFRESH_COOKIE_EXPIRES_IN || '7') * 24 * 60 * 60 * 1000)
    });
};

const signToken = (id: number, role: string) => {
    return jsonwebtoken.sign({ id, role }, process.env.JWT_SECRET as string, {
        expiresIn: process.env.JWT_EXPIRES_IN as jsonwebtoken.SignOptions['expiresIn'],
    });
};

const signRefreshToken = (id: number) => {
    return jsonwebtoken.sign({ id }, (process.env.JWT_REFRESH_SECRET || 'my-refresh-secret') as string, {
        expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d') as jsonwebtoken.SignOptions['expiresIn'],
    });
};



export const register = async (req: Request, res: Response, next: NextFunction) => {
    try {

        const { email, password, role } = req.body;

        if (!email || !password) {
            return next(new AppError('Email ve şifre zorunlu', 400));
        }

        const existingUser = users.find(u => u.email === email);
        if (existingUser) {
            return next(new AppError('Bu email hesabı kullanımda', 400));
        }

        // Güvenlik: Veritabanı sızıntılarına karşı parolayı düz metin yerine hashliyoruz
        const hashedPassword = await bcrypt.hash(password, 12);

        const newUser = {
            id: users.length + 1,
            email,
            password: hashedPassword,
            role: role || 'USER',
        };

        users.push(newUser);
        const token = signToken(newUser.id, newUser.role);
        const refreshToken = signRefreshToken(newUser.id);
        refreshTokens.push(refreshToken);

        setAuthCookies(res, token, refreshToken);

        res.status(201).json({
            status: 'success',
            data: {
                user: {
                    id: newUser.id,
                    email: newUser.email,
                    role: newUser.role
                }
            }
        });
    } catch (error) {
        next(error);
    }
};


export const login = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return next(new AppError('Email ve şifre zorunlu', 400));
        }

        const user = users.find(u => u.email === email);
        if (!user || !user.password) {
            return next(new AppError('Kullanıcı veya şifre geçersiz', 401));
        }

        // Girilen parolayı (düz metin), veritabanında saklanan (hashli) parola ile karşılaştırır
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return next(new AppError('Hatalı şifre', 401));
        }

        const token = signToken(user.id, user.role);
        const refreshToken = signRefreshToken(user.id);
        refreshTokens.push(refreshToken);

        setAuthCookies(res, token, refreshToken);

        res.status(200).json({
            status: 'success'
        });
    } catch (error) {
        next(error);
    }
};

export const refresh = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { refreshToken } = req.cookies;

        if (!refreshToken) {
            return next(new AppError('Refresh token zorunlu', 400));
        }

        if (!refreshTokens.includes(refreshToken)) {
            return next(new AppError('Geçersiz refresh token', 403));
        }

        jsonwebtoken.verify(refreshToken, (process.env.JWT_REFRESH_SECRET || 'my-refresh-secret') as string, (err: any, decoded: any) => {
            if (err) {
                return next(new AppError('Geçersiz veya süresi dolmuş refresh token', 403));
            }

            const user = users.find(u => u.id === decoded.id);
            if (!user) {
                return next(new AppError('Kullanıcı bulunamadı', 401));
            }

            const newAccessToken = signToken(user.id, user.role);
            res.cookie('jwt', newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict' as const,
                expires: new Date(Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRES_IN || '1') * 24 * 60 * 60 * 1000)
            });

            res.status(200).json({
                status: 'success'
            });
        });
    } catch (error) {
        next(error);
    }
};

export const logout = (req: Request, res: Response) => {
    res.cookie('jwt', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });
    res.cookie('refreshToken', 'loggedout', {
        expires: new Date(Date.now() + 10 * 1000),
        httpOnly: true
    });
    res.status(200).json({ status: 'success' });
};
