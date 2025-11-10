/**
 * Role definitions and permissions
 */

export const ROLES = {
  ADMIN: 'admin',
  WORKER: 'worker'
};

/**
 * Admin permissions
 */
export const ADMIN_PERMISSIONS = [
  // Product permissions
  'products.create',
  'products.read',
  'products.update',
  'products.delete',
  
  // Sales permissions
  'sales.create',
  'sales.read.all',
  'sales.read.own',
  'sales.update',
  'sales.delete',
  
  // Report permissions
  'reports.daily.all',
  'reports.monthly',
  'reports.product',
  'reports.overall',
  'reports.pdf',
  'reports.dashboard',
  
  // User management permissions
  'users.create',
  'users.read',
  'users.update',
  'users.delete',
  
  // Barcode permissions
  'barcode.generate',
  'barcode.scan',
  'barcode.validate'
];

/**
 * Worker permissions
 */
export const WORKER_PERMISSIONS = [
  // Product permissions (read-only)
  'products.read',
  
  // Sales permissions
  'sales.create',
  'sales.read.own',
  
  // Report permissions (limited)
  'reports.daily.own',
  
  // Barcode permissions
  'barcode.scan',
  'barcode.validate'
];

/**
 * Get permissions for a role
 * @param {string} role - User role
 * @returns {Array<string>} Array of permissions
 */
export const getRolePermissions = (role) => {
  switch (role) {
    case ROLES.ADMIN:
      return ADMIN_PERMISSIONS;
    case ROLES.WORKER:
      return WORKER_PERMISSIONS;
    default:
      return [];
  }
};

/**
 * Check if a role has a specific permission
 * @param {string} role - User role
 * @param {string} permission - Permission to check
 * @returns {boolean}
 */
export const hasPermission = (role, permission) => {
  const permissions = getRolePermissions(role);
  return permissions.includes(permission);
};

/**
 * Check if a role has any of the specified permissions
 * @param {string} role - User role
 * @param {Array<string>} permissions - Permissions to check
 * @returns {boolean}
 */
export const hasAnyPermission = (role, permissions) => {
  return permissions.some(permission => hasPermission(role, permission));
};

/**
 * Check if a role has all of the specified permissions
 * @param {string} role - User role
 * @param {Array<string>} permissions - Permissions to check
 * @returns {boolean}
 */
export const hasAllPermissions = (role, permissions) => {
  return permissions.every(permission => hasPermission(role, permission));
};

export default {
  ROLES,
  ADMIN_PERMISSIONS,
  WORKER_PERMISSIONS,
  getRolePermissions,
  hasPermission,
  hasAnyPermission,
  hasAllPermissions
};
