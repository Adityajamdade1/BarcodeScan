import { getAuth } from '../config/firebase.config.js';
import firebaseService from '../services/firebase.service.js';

/**
 * Verify Firebase ID token from request header
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const verifyToken = async (req, res, next) => {
  try {
    // Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'No token provided. Authorization header must be in format: Bearer <token>'
        }
      });
    }

    // Extract token
    const token = authHeader.split('Bearer ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid token format'
        }
      });
    }

    // Verify token with Firebase Admin
    const auth = getAuth();
    const decodedToken = await auth.verifyIdToken(token);
    
    // Attach decoded token to request
    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      emailVerified: decodedToken.email_verified
    };

    next();
  } catch (error) {
    console.error('Token verification error:', error);
    
    // Handle specific Firebase Auth errors
    if (error.code === 'auth/id-token-expired') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token has expired. Please login again.',
          code: 'TOKEN_EXPIRED'
        }
      });
    }
    
    if (error.code === 'auth/id-token-revoked') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Token has been revoked. Please login again.',
          code: 'TOKEN_REVOKED'
        }
      });
    }
    
    if (error.code === 'auth/argument-error') {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Invalid token format',
          code: 'INVALID_TOKEN'
        }
      });
    }

    return res.status(401).json({
      success: false,
      error: {
        message: 'Authentication failed. Invalid or expired token.',
        code: 'AUTH_FAILED'
      }
    });
  }
};

/**
 * Attach user details from Firestore to request
 * Must be used after verifyToken middleware
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const attachUser = async (req, res, next) => {
  try {
    // Check if user was attached by verifyToken
    if (!req.user || !req.user.uid) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'User not authenticated'
        }
      });
    }

    // Get user details from Firestore
    const userDoc = await firebaseService.getDocument('users', req.user.uid);

    if (!userDoc) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'User not found in database. Please complete registration.'
        }
      });
    }

    // Check if user is active
    if (userDoc.isActive === false) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'User account is deactivated. Please contact administrator.'
        }
      });
    }

    // Attach full user details to request
    req.user = {
      ...req.user,
      ...userDoc
    };

    next();
  } catch (error) {
    console.error('Error attaching user:', error);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve user information'
      }
    });
  }
};

/**
 * Combined middleware: verify token and attach user
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const authenticate = async (req, res, next) => {
  await verifyToken(req, res, async (err) => {
    if (err) return;
    await attachUser(req, res, next);
  });
};

/**
 * Optional authentication - doesn't fail if no token provided
 * Useful for endpoints that work differently for authenticated vs anonymous users
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next middleware function
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // No token provided, continue without user
      req.user = null;
      return next();
    }

    // Token provided, verify it
    await authenticate(req, res, next);
  } catch (error) {
    // If verification fails, continue without user
    req.user = null;
    next();
  }
};

export default {
  verifyToken,
  attachUser,
  authenticate,
  optionalAuth
};
