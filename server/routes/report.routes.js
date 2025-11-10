import express from 'express';
import {
  getDailyReport,
  getMonthlyReport,
  getProductReport,
  getOverallReport,
  getDashboardStats
} from '../controllers/report.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';

const router = express.Router();

/**
 * @route   GET /api/reports/dashboard
 * @desc    Get dashboard statistics
 * @access  Private (Admin & Worker)
 */
router.get('/dashboard', authenticate, getDashboardStats);

/**
 * @route   GET /api/reports/daily
 * @desc    Get daily report
 * @access  Private (Admin & Worker)
 */
router.get('/daily', authenticate, getDailyReport);

/**
 * @route   GET /api/reports/monthly
 * @desc    Get monthly report
 * @access  Private (Admin & Worker)
 */
router.get('/monthly', authenticate, getMonthlyReport);

/**
 * @route   GET /api/reports/product/:id
 * @desc    Get product report
 * @access  Private (Admin only)
 */
router.get('/product/:id', authenticate, requireAdmin, getProductReport);

/**
 * @route   GET /api/reports/overall
 * @desc    Get overall report
 * @access  Private (Admin & Worker)
 */
router.get('/overall', authenticate, getOverallReport);

export default router;
