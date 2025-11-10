import express from 'express';
import {
  generateBarcode,
  validateBarcode,
  generateBarcodeImage
} from '../controllers/barcode.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';

const router = express.Router();

/**
 * @route   POST /api/barcode/generate
 * @desc    Generate a new unique barcode
 * @access  Private (Admin only)
 */
router.post('/generate', authenticate, requireAdmin, generateBarcode);

/**
 * @route   GET /api/barcode/validate/:code
 * @desc    Validate barcode format and uniqueness
 * @access  Private (Admin & Worker)
 */
router.get('/validate/:code', authenticate, validateBarcode);

/**
 * @route   GET /api/barcode/image/:code
 * @desc    Generate barcode image
 * @access  Private (Admin & Worker)
 */
router.get('/image/:code', authenticate, generateBarcodeImage);

export default router;
