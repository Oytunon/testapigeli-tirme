import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { Product } from '../types';

let products: Product[] = [
    { id: 1, name: 'Telefon', price: 15000 },
    { id: 2, name: 'Bilgisayar', price: 30000 }
];


export const getAllProducts = (req: Request, res: Response, next: NextFunction) => {
    res.status(200).json({
        status: 'success',
        results: products.length,
        data: { products }
    });
};

export const getProduct = (req: Request, res: Response, next: NextFunction) => {
    const product = products.find(p => p.id === parseInt(req.params.id as string));

    if (!product) {
        return next(new AppError('Ürün bulunamadı', 404));
    }

    res.status(200).json({
        status: 'success',
        data: { product }
    });
};


export const createProduct = (req: Request, res: Response, next: NextFunction) => {
    const { name, price } = req.body;

    if (!name || !price) {
        return next(new AppError('Ürün adı ve fiyatı zorunlu', 400));
    }

    const newProduct = {
        id: products.length ? products[products.length - 1].id + 1 : 1,
        name,
        price
    };

    products.push(newProduct);

    res.status(201).json({
        status: 'success',
        data: { product: newProduct }
    });
};


export const updateProduct = (req: Request, res: Response, next: NextFunction) => {
    const index = products.findIndex(p => p.id === parseInt(req.params.id as string));

    if (index === -1) {
        return next(new AppError('Ürün bulunamadı', 404));
    }


    products[index] = { ...products[index], ...req.body };

    res.status(200).json({
        status: 'success',
        data: { product: products[index] }
    });
};


export const deleteProduct = (req: Request, res: Response, next: NextFunction) => {
    const index = products.findIndex(p => p.id === parseInt(req.params.id as string));

    if (index === -1) {
        return next(new AppError('Ürün bulunamadı', 404));
    }

    products.splice(index, 1);

    res.status(204).json({
        status: 'success',
        data: null
    });
};
