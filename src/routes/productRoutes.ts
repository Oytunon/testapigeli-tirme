import { Router } from 'express';
import { getAllProducts, getProduct, createProduct, updateProduct, deleteProduct } from '../controllers/productController';
import { protect, restrictTo } from '../middlewares/authMiddleware';

const router = Router();


router.route('/')
    .get(getAllProducts)
    .post(protect, restrictTo('ADMIN'), createProduct);


router.route('/:id')
    .get(getProduct)
    .patch(protect, restrictTo('ADMIN'), updateProduct)
    .delete(protect, restrictTo('ADMIN'), deleteProduct);

export default router;
