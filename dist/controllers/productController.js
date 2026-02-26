"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteProduct = exports.updateProduct = exports.createProduct = exports.getProduct = exports.getAllProducts = void 0;
const AppError_1 = require("../utils/AppError");
let products = [
    { id: 1, name: 'Telefon', price: 15000 },
    { id: 2, name: 'Bilgisayar', price: 30000 }
];
const getAllProducts = (req, res, next) => {
    res.status(200).json({
        status: 'success',
        results: products.length,
        data: { products }
    });
};
exports.getAllProducts = getAllProducts;
const getProduct = (req, res, next) => {
    const product = products.find(p => p.id === parseInt(req.params.id));
    if (!product) {
        return next(new AppError_1.AppError('Ürün bulunamadı', 404));
    }
    res.status(200).json({
        status: 'success',
        data: { product }
    });
};
exports.getProduct = getProduct;
const createProduct = (req, res, next) => {
    const { name, price } = req.body;
    if (!name || !price) {
        return next(new AppError_1.AppError('Ürün adı ve fiyatı zorunlu', 400));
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
exports.createProduct = createProduct;
const updateProduct = (req, res, next) => {
    const index = products.findIndex(p => p.id === parseInt(req.params.id));
    if (index === -1) {
        return next(new AppError_1.AppError('Ürün bulunamadı', 404));
    }
    products[index] = { ...products[index], ...req.body };
    res.status(200).json({
        status: 'success',
        data: { product: products[index] }
    });
};
exports.updateProduct = updateProduct;
const deleteProduct = (req, res, next) => {
    const index = products.findIndex(p => p.id === parseInt(req.params.id));
    if (index === -1) {
        return next(new AppError_1.AppError('Ürün bulunamadı', 404));
    }
    products.splice(index, 1);
    res.status(204).json({
        status: 'success',
        data: null
    });
};
exports.deleteProduct = deleteProduct;
