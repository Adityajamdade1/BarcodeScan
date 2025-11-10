import { hasPermission, hasAnyPermission, hasAllPermissions } from '../config/roles.config.js';
import { PERMISSIONS } from '../config/permissions.config.js';

/**
 * Middleware to check if user has a specific permission
 * @param {string} permission - Required permission
 * @returns {Function} Express middleware function
 */
export const requirePermission = (permission) => {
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

      if (!hasPermission(req.user.role, permission)) {
        return res.status(403).json({
          success: false,
          error: {
            message: 'You do not have permission to perform this action',
            code: 'PERMISSION_DENIED',
            requiredPermission: permission
          }
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        error: {
          message: 'Failed to verify permissions'
        }
      });
    }
  };
};

/**
 * Middleware to check if user has any of the specified permissions
 * @param {Array<string>} permissions - Array of permissions (user needs at least one)
 * @returns {Function} Express middleware function
 */
export const requireAnyPermission = (permissions) => {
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

      if (!hasAnyPermission(req.user.role, permissions)) {
        return res.status(403).json({
          success: false,
          error: {
            message: 'You do not have permission to perform this action',
            code: 'PERMISSION_DENIED',
            requiredPermissions: permissions
          }
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        error: {
          message: 'Failed to verify permissions'
        }
      });
    }
  };
};

/**
 * Middleware to check if user has all of the specified permissions
 * @param {Array<string>} permissions - Array of permissions (user needs all)
 * @returns {Function} Express middleware function
 */
export const requireAllPermissions = (permissions) => {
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

      if (!hasAllPermissions(req.user.role, permissions)) {
        return res.status(403).json({
          success: false,
          error: {
            message: 'You do not have all required permissions to perform this action',
            code: 'INSUFFICIENT_PERMISSIONS',
            requiredPermissions: permissions
          }
        });
      }

      next();
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        error: {
          message: 'Failed to verify permissions'
        }
      });
    }
  };
};

/**
 * Middleware to check if user can manage products
 */
export const canManageProducts = requirePermission(PERMISSIONS.PRODUCTS.CREATE);

/**
 * Middleware to check if user can view all reports
 */
export const canViewAllReports = requireAnyPermission([
  PERMISSIONS.REPORTS.MONTHLY,
  PERMISSIONS.REPORTS.PRODUCT,
  PERMISSIONS.REPORTS.OVERALL
]);

/**
 * Middleware to check if user can manage users
 */
export const canManageUsers = requirePermission(PERMISSIONS.USERS.CREATE);

/**
 * Middleware to check if user can create products
 */
export const canCreateProducts = requirePermission(PERMISSIONS.PRODUCTS.CREATE);

/**
 * Middleware to check if user can update products
 */
export const canUpdateProducts = requirePermission(PERMISSIONS.PRODUCTS.UPDATE);

/**
 * Middleware to check if user can delete products
 */
export const canDeleteProducts = requirePermission(PERMISSIONS.PRODUCTS.DELETE);

/**
 * Middleware to check if user can view all sales
 */
export const canViewAllSales = requirePermission(PERMISSIONS.SALES.READ_ALL);

/**
 * Middleware to check if user can generate PDF reports
 */
export const canGeneratePDF = requirePermission(PERMISSIONS.REPORTS.PDF);

/**
 * Middleware to check if user can generate barcodes
 */
export const canGenerateBarcode = requirePermission(PERMISSIONS.BARCODE.GENERATE);

export default {
  requirePermission,
  requireAnyPermission,
  requireAllPermissions,
  canManageProducts,
  canViewAllReports,
  canManageUsers,
  canCreateProducts,
  canUpdateProducts,
  canDeleteProducts,
  canViewAllSales,
  canGeneratePDF,
  canGenerateBarcode
};
