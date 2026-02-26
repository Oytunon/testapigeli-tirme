
import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import { globalErrorHandler } from './middlewares/errorHandler';
import { AppError } from './utils/AppError';
import authRoutes from './routes/authRoutes';
import productRoutes from './routes/productRoutes';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// İstemci (Frontend) ve Sunucu (Backend) arası Cross-Origin veri alışverişini sağlar
// JSON verilerini ve HttpOnly çerezleri okuyabilmek için gerekli parser'lar
app.use(cors());
app.use(express.json());
app.use(cookieParser());

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

app.get('/', (req: Request, res: Response) => {
    res.status(200).json({ status: 'success', message: 'API is running' });
});

app.all(/\/.*/, (req: Request, res: Response, next: NextFunction) => {
    next(new AppError(`${req.originalUrl} bulunamadı`, 404));
});

app.use(globalErrorHandler);

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
