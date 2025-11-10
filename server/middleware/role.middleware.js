import { ROLES } from '../config/roles.config.js';

/**
 * Middleware to require Admin role
 * Must be used after authenticate middleware
 */
export const requireAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTH_REQUIRED'
        }
      });
    }

    if (req.user.role !== ROLES.ADMIN) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Admin access required. You do not have permission to perform this action.',
          code: 'ADMIN_REQUIRED'
        }
      });
    }

    next();
  } catch (error) {
    console.error('Role check error:', error);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Failed to verify user role'
      }
    });
  }
};

/**
 * Middleware to require authentication (any role)
 * Alias for authenticate middleware
 */
export const requireAuth = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        message: 'Authentication required',
        code: 'AUTH_REQUIRED'
      }
    });
  }
  next();
};

/**
 * Middleware to check if user has one of the allowed roles
 * @param {Array<string>} allowedRoles - Array of allowed roles
 * @returns {Function} Express middleware function
 */
export const checkRole = (allowedRoles) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: {
            message: 'Authentication required',
            code: 'AUTH_REQUIRED'
          }
        });
      }

      if (!allowedRoles.includes(req.user.role)) {
        return res.status(403).json({
          success: false,
          error: {
            message: `Access denied. Required role: ${allowedRoles.join(' or ')}`,
            code: 'INSUFFICIENT_ROLE'
          }
        });
      }

      next();
    } catch (error) {
      console.error('Role check error:', error);
      return res.status(500).json({
        success: false,
        error: {
          message: 'Failed to verify user role'
        }
      });
    }
  };
};

/**
 * Middleware to require Worker role
 * Must be used after authenticate middleware
 */
export const requireWorker = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTH_REQUIRED'
        }
      });
    }

    if (req.user.role !== ROLES.WORKER) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Worker access required',
          code: 'WORKER_REQUIRED'
        }
      });
    }

    next();
  } catch (error) {
    console.error('Role check error:', error);
    return res.status(500).json({
      success: false,
      error: {
        message: 'Failed to verify user role'
      }
    });
  }
};

/**
 * Middleware to allow both Admin and Worker roles
 * Must be used after authenticate middleware
 */
export const requireAdminOrWorker = checkRole([ROLES.ADMIN, ROLES.WORKER]);

export default {
  requireAdmin,
  requireAuth,
  requireWorker,
  requireAdminOrWorker,
  checkRole
};
