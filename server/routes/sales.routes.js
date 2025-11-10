import express from 'express';
import {
  createSaleHandler,
  getAllSales,
  getSaleById,
  getMySales,
  getDailySales
} from '../controllers/sales.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';

const router = express.Router();

/**
 * @route   POST /api/sales
 * @desc    Create new sale
 * @access  Private (Admin & Worker)
 */
router.post('/', authenticate, createSaleHandler);

/**
 * @route   GET /api/sales
 * @desc    Get all sales (role-filtered)
 * @access  Private (Admin & Worker)
 */
router.get('/', authenticate, getAllSales);

/**
 * @route   GET /api/sales/my-daily
 * @desc    Get worker's daily sales
 * @access  Private (Admin & Worker)
 */
router.get('/my-daily', authenticate, getDailySales);

/**
 * @route   GET /api/sales/my
 * @desc    Get worker's own sales
 * @access  Private (Admin & Worker)
 */
router.get('/my', authenticate, getMySales);

/**
 * @route   GET /api/sales/:id
 * @desc    Get sale by ID
 * @access  Private (Admin & Worker)
 */
router.get('/:id', authenticate, getSaleById);

export default router;
