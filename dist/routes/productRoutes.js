"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const productController_1 = require("../controllers/productController");
const authMiddleware_1 = require("../middlewares/authMiddleware");
const router = (0, express_1.Router)();
router.route('/')
    .get(productController_1.getAllProducts)
    .post(authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), productController_1.createProduct);
router.route('/:id')
    .get(productController_1.getProduct)
    .patch(authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), productController_1.updateProduct)
    .delete(authMiddleware_1.protect, (0, authMiddleware_1.restrictTo)('ADMIN'), productController_1.deleteProduct);
exports.default = router;
