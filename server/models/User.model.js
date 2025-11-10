/**
 * User Model
 * Represents a user in the system (Admin or Worker)
 */

import { ROLES } from '../config/roles.config.js';

/**
 * User schema structure
 */
export const UserSchema = {
  uid: 'string',              // Firebase UID (unique)
  email: 'string',            // User email (unique)
  name: 'string',             // Full name
  role: 'string',             // 'admin' | 'worker'
  createdAt: 'timestamp',     // Account creation date
  createdBy: 'string',        // UID of admin who created (for workers)
  isActive: 'boolean',        // Account status
  lastLogin: 'timestamp',     // Last login timestamp
  updatedAt: 'timestamp'      // Last update timestamp
};

/**
 * Validate user data
 * @param {Object} userData - User data to validate
 * @returns {Object} { valid: boolean, errors: Array }
 */
export const validateUser = (userData) => {
  const errors = [];

  // Required fields
  if (!userData.email || typeof userData.email !== 'string') {
    errors.push('Email is required and must be a string');
  } else if (!/\S+@\S+\.\S+/.test(userData.email)) {
    errors.push('Email format is invalid');
  }

  if (!userData.name || typeof userData.name !== 'string') {
    errors.push('Name is required and must be a string');
  } else if (userData.name.trim().length < 2) {
    errors.push('Name must be at least 2 characters long');
  }

  if (!userData.role || typeof userData.role !== 'string') {
    errors.push('Role is required and must be a string');
  } else if (!Object.values(ROLES).includes(userData.role)) {
    errors.push(`Role must be one of: ${Object.values(ROLES).join(', ')}`);
  }

  // Optional fields validation
  if (userData.isActive !== undefined && typeof userData.isActive !== 'boolean') {
    errors.push('isActive must be a boolean');
  }

  if (userData.createdBy && typeof userData.createdBy !== 'string') {
    errors.push('createdBy must be a string (UID)');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Create a new user object with default values
 * @param {Object} userData - User data
 * @returns {Object} User object
 */
export const createUser = (userData) => {
  const now = new Date().toISOString();
  
  return {
    uid: userData.uid,
    email: userData.email.toLowerCase().trim(),
    name: userData.name.trim(),
    role: userData.role,
    isActive: userData.isActive !== undefined ? userData.isActive : true,
    createdBy: userData.createdBy || null,
    createdAt: now,
    lastLogin: now,
    updatedAt: now
  };
};

/**
 * Update user object
 * @param {Object} existingUser - Existing user data
 * @param {Object} updates - Updates to apply
 * @returns {Object} Updated user object
 */
export const updateUser = (existingUser, updates) => {
  const allowedUpdates = ['name', 'email', 'isActive', 'role'];
  const updatedUser = { ...existingUser };

  allowedUpdates.forEach(field => {
    if (updates[field] !== undefined) {
      updatedUser[field] = updates[field];
    }
  });

  updatedUser.updatedAt = new Date().toISOString();

  return updatedUser;
};

/**
 * Sanitize user data for client response (remove sensitive fields)
 * @param {Object} user - User object
 * @returns {Object} Sanitized user object
 */
export const sanitizeUser = (user) => {
  const { ...sanitized } = user;
  // Currently no sensitive fields to remove, but this is a placeholder
  // for future additions like password hashes, tokens, etc.
  return sanitized;
};

/**
 * Check if user is admin
 * @param {Object} user - User object
 * @returns {boolean}
 */
export const isAdmin = (user) => {
  return user && user.role === ROLES.ADMIN;
};

/**
 * Check if user is worker
 * @param {Object} user - User object
 * @returns {boolean}
 */
export const isWorker = (user) => {
  return user && user.role === ROLES.WORKER;
};

/**
 * Check if user is active
 * @param {Object} user - User object
 * @returns {boolean}
 */
export const isActive = (user) => {
  return user && user.isActive === true;
};

/**
 * Firestore collection name
 */
export const COLLECTION_NAME = 'users';

/**
 * Firestore indexes required for this collection
 */
export const REQUIRED_INDEXES = [
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'role', order: 'ASCENDING' },
      { fieldPath: 'createdAt', order: 'DESCENDING' }
    ]
  },
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'isActive', order: 'ASCENDING' },
      { fieldPath: 'role', order: 'ASCENDING' }
    ]
  }
];

export default {
  UserSchema,
  validateUser,
  createUser,
  updateUser,
  sanitizeUser,
  isAdmin,
  isWorker,
  isActive,
  COLLECTION_NAME,
  REQUIRED_INDEXES
};
