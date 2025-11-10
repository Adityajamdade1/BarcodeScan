import { getAuth } from '../config/firebase.config.js';
import firebaseService from '../services/firebase.service.js';
import { validateUser, createUser, COLLECTION_NAME } from '../models/User.model.js';

/**
 * Get all users (Admin only)
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await firebaseService.getDocuments(COLLECTION_NAME, {
      orderBy: ['createdAt', 'desc']
    });

    res.status(200).json({
      success: true,
      data: users,
      count: users.length
    });
  } catch (error) {
    console.error('Get all users error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve users',
        details: error.message
      }
    });
  }
};

/**
 * Create worker account (Admin only)
 */
export const createWorker = async (req, res) => {
  try {
    const { email, password, name } = req.body;

    // Validate input
    if (!email || !password || !name) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Email, password, and name are required'
        }
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Password must be at least 6 characters'
        }
      });
    }

    // Create user in Firebase Auth
    const auth = getAuth();
    const userRecord = await auth.createUser({
      email,
      password,
      displayName: name
    });

    // Validate user data
    const userData = {
      email,
      name,
      role: 'worker',
      uid: userRecord.uid
    };

    const validation = validateUser(userData);
    if (!validation.valid) {
      // Delete from Firebase Auth if validation fails
      await auth.deleteUser(userRecord.uid);
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: validation.errors
        }
      });
    }

    // Create user document in Firestore
    const user = createUser({
      ...userData,
      createdBy: req.user.uid
    });

    await firebaseService.createDocument(COLLECTION_NAME, user, userRecord.uid);

    res.status(201).json({
      success: true,
      data: { uid: userRecord.uid, ...user },
      message: 'Worker account created successfully'
    });
  } catch (error) {
    console.error('Create worker error:', error);
    
    if (error.code === 'auth/email-already-exists') {
      return res.status(409).json({
        success: false,
        error: {
          message: 'Email already exists'
        }
      });
    }

    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to create worker account',
        details: error.message
      }
    });
  }
};

/**
 * Get user by ID (Admin only)
 */
export const getUserById = async (req, res) => {
  try {
    const { id } = req.params;
    const user = await firebaseService.getDocument(COLLECTION_NAME, id);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve user',
        details: error.message
      }
    });
  }
};

/**
 * Update user (Admin only)
 */
export const updateUser = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const user = await firebaseService.getDocument(COLLECTION_NAME, id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found'
        }
      });
    }

    // Update in Firestore
    await firebaseService.updateDocument(COLLECTION_NAME, id, updates);

    // Update in Firebase Auth if email or name changed
    if (updates.email || updates.name) {
      const auth = getAuth();
      const authUpdates = {};
      if (updates.email) authUpdates.email = updates.email;
      if (updates.name) authUpdates.displayName = updates.name;
      await auth.updateUser(id, authUpdates);
    }

    res.status(200).json({
      success: true,
      message: 'User updated successfully'
    });
  } catch (error) {
    console.error('Update user error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to update user',
        details: error.message
      }
    });
  }
};

/**
 * Delete user (Admin only)
 */
export const deleteUser = async (req, res) => {
  try {
    const { id } = req.params;

    // Cannot delete self
    if (id === req.user.uid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Cannot delete your own account'
        }
      });
    }

    const user = await firebaseService.getDocument(COLLECTION_NAME, id);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found'
        }
      });
    }

    // Delete from Firebase Auth
    const auth = getAuth();
    await auth.deleteUser(id);

    // Delete from Firestore
    await firebaseService.deleteDocument(COLLECTION_NAME, id);

    res.status(200).json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    console.error('Delete user error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to delete user',
        details: error.message
      }
    });
  }
};

export default {
  getAllUsers,
  createWorker,
  getUserById,
  updateUser,
  deleteUser
};
