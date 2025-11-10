import express from 'express';
import {
  createProductHandler,
  getAllProducts,
  getProductById,
  updateProductHandler,
  deleteProduct,
  getProductByBarcode
} from '../controllers/product.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';

const router = express.Router();

/**
 * @route   GET /api/products
 * @desc    Get all products
 * @access  Private (Admin & Worker)
 */
router.get('/', authenticate, getAllProducts);

/**
 * @route   GET /api/products/barcode/:code
 * @desc    Get product by barcode
 * @access  Private (Admin & Worker)
 */
router.get('/barcode/:code', authenticate, getProductByBarcode);

/**
 * @route   GET /api/products/:id
 * @desc    Get product by ID
 * @access  Private (Admin & Worker)
 */
router.get('/:id', authenticate, getProductById);

/**
 * @route   POST /api/products
 * @desc    Create new product
 * @access  Private (Admin only)
 */
router.post('/', authenticate, requireAdmin, createProductHandler);

/**
 * @route   PUT /api/products/:id
 * @desc    Update product
 * @access  Private (Admin only)
 */
router.put('/:id', authenticate, requireAdmin, updateProductHandler);

/**
 * @route   DELETE /api/products/:id
 * @desc    Delete product
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, requireAdmin, deleteProduct);

export default router;
