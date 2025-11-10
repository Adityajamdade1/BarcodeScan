import express from 'express';
import {
  getAllUsers,
  createWorker,
  getUserById,
  updateUser,
  deleteUser
} from '../controllers/user.controller.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { requireAdmin } from '../middleware/role.middleware.js';

const router = express.Router();

/**
 * @route   GET /api/users
 * @desc    Get all users
 * @access  Private (Admin only)
 */
router.get('/', authenticate, requireAdmin, getAllUsers);

/**
 * @route   POST /api/users/worker
 * @desc    Create worker account
 * @access  Private (Admin only)
 */
router.post('/worker', authenticate, requireAdmin, createWorker);

/**
 * @route   GET /api/users/:id
 * @desc    Get user by ID
 * @access  Private (Admin only)
 */
router.get('/:id', authenticate, requireAdmin, getUserById);

/**
 * @route   PUT /api/users/:id
 * @desc    Update user
 * @access  Private (Admin only)
 */
router.put('/:id', authenticate, requireAdmin, updateUser);

/**
 * @route   DELETE /api/users/:id
 * @desc    Delete user
 * @access  Private (Admin only)
 */
router.delete('/:id', authenticate, requireAdmin, deleteUser);

export default router;
