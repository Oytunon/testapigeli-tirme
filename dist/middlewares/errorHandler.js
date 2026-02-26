"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.globalErrorHandler = void 0;
const AppError_1 = require("../utils/AppError");
const globalErrorHandler = (err, req, res, next) => {
    err.statusCode = err.statusCode || 500;
    err.status = err.status || 'error';
    console.error(`[ERROR]: ${err.message}`);
    if (err instanceof AppError_1.AppError) {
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
exports.globalErrorHandler = globalErrorHandler;
