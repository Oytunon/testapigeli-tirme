"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.logout = exports.refresh = exports.login = exports.register = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const jsonwebtoken = __importStar(require("jsonwebtoken"));
const db_1 = require("../utils/db");
const AppError_1 = require("../utils/AppError");
const setAuthCookies = (res, token, refreshToken) => {
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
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
const signToken = (id, role) => {
    return jsonwebtoken.sign({ id, role }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN,
    });
};
const signRefreshToken = (id) => {
    return jsonwebtoken.sign({ id }, (process.env.JWT_REFRESH_SECRET || 'my-refresh-secret'), {
        expiresIn: (process.env.JWT_REFRESH_EXPIRES_IN || '7d'),
    });
};
const register = async (req, res, next) => {
    try {
        const { email, password, role } = req.body;
        if (!email || !password) {
            return next(new AppError_1.AppError('Email ve şifre zorunlu', 400));
        }
        const existingUser = db_1.users.find(u => u.email === email);
        if (existingUser) {
            return next(new AppError_1.AppError('Bu email hesabı kullanımda', 400));
        }
        const hashedPassword = await bcryptjs_1.default.hash(password, 12);
        const newUser = {
            id: db_1.users.length + 1,
            email,
            password: hashedPassword,
            role: role || 'USER',
        };
        db_1.users.push(newUser);
        const token = signToken(newUser.id, newUser.role);
        const refreshToken = signRefreshToken(newUser.id);
        db_1.refreshTokens.push(refreshToken);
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
    }
    catch (error) {
        next(error);
    }
};
exports.register = register;
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;
        if (!email || !password) {
            return next(new AppError_1.AppError('Email ve şifre zorunlu', 400));
        }
        const user = db_1.users.find(u => u.email === email);
        if (!user || !user.password) {
            return next(new AppError_1.AppError('Kullanıcı veya şifre geçersiz', 401));
        }
        const isMatch = await bcryptjs_1.default.compare(password, user.password);
        if (!isMatch) {
            return next(new AppError_1.AppError('Hatalı şifre', 401));
        }
        const token = signToken(user.id, user.role);
        const refreshToken = signRefreshToken(user.id);
        db_1.refreshTokens.push(refreshToken);
        setAuthCookies(res, token, refreshToken);
        res.status(200).json({
            status: 'success'
        });
    }
    catch (error) {
        next(error);
    }
};
exports.login = login;
const refresh = async (req, res, next) => {
    try {
        const { refreshToken } = req.cookies;
        if (!refreshToken) {
            return next(new AppError_1.AppError('Refresh token zorunlu', 400));
        }
        if (!db_1.refreshTokens.includes(refreshToken)) {
            return next(new AppError_1.AppError('Geçersiz refresh token', 403));
        }
        jsonwebtoken.verify(refreshToken, (process.env.JWT_REFRESH_SECRET || 'my-refresh-secret'), (err, decoded) => {
            if (err) {
                return next(new AppError_1.AppError('Geçersiz veya süresi dolmuş refresh token', 403));
            }
            const user = db_1.users.find(u => u.id === decoded.id);
            if (!user) {
                return next(new AppError_1.AppError('Kullanıcı bulunamadı', 401));
            }
            const newAccessToken = signToken(user.id, user.role);
            res.cookie('jwt', newAccessToken, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'strict',
                expires: new Date(Date.now() + parseInt(process.env.JWT_COOKIE_EXPIRES_IN || '1') * 24 * 60 * 60 * 1000)
            });
            res.status(200).json({
                status: 'success'
            });
        });
    }
    catch (error) {
        next(error);
    }
};
exports.refresh = refresh;
const logout = (req, res) => {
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
exports.logout = logout;
