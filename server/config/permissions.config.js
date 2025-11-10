/**
 * Permission mappings for different resources and actions
 */

export const PERMISSIONS = {
  // Product permissions
  PRODUCTS: {
    CREATE: 'products.create',
    READ: 'products.read',
    UPDATE: 'products.update',
    DELETE: 'products.delete'
  },
  
  // Sales permissions
  SALES: {
    CREATE: 'sales.create',
    READ_ALL: 'sales.read.all',
    READ_OWN: 'sales.read.own',
    UPDATE: 'sales.update',
    DELETE: 'sales.delete'
  },
  
  // Report permissions
  REPORTS: {
    DAILY_ALL: 'reports.daily.all',
    DAILY_OWN: 'reports.daily.own',
    MONTHLY: 'reports.monthly',
    PRODUCT: 'reports.product',
    OVERALL: 'reports.overall',
    PDF: 'reports.pdf',
    DASHBOARD: 'reports.dashboard'
  },
  
  // User management permissions
  USERS: {
    CREATE: 'users.create',
    READ: 'users.read',
    UPDATE: 'users.update',
    DELETE: 'users.delete'
  },
  
  // Barcode permissions
  BARCODE: {
    GENERATE: 'barcode.generate',
    SCAN: 'barcode.scan',
    VALIDATE: 'barcode.validate'
  }
};

/**
 * Resource-based permission groups
 */
export const RESOURCE_PERMISSIONS = {
  products: ['products.create', 'products.read', 'products.update', 'products.delete'],
  sales: ['sales.create', 'sales.read.all', 'sales.read.own', 'sales.update', 'sales.delete'],
  reports: ['reports.daily.all', 'reports.daily.own', 'reports.monthly', 'reports.product', 'reports.overall', 'reports.pdf', 'reports.dashboard'],
  users: ['users.create', 'users.read', 'users.update', 'users.delete'],
  barcode: ['barcode.generate', 'barcode.scan', 'barcode.validate']
};

/**
 * Get all permissions for a resource
 * @param {string} resource - Resource name
 * @returns {Array<string>} Array of permissions
 */
export const getResourcePermissions = (resource) => {
  return RESOURCE_PERMISSIONS[resource] || [];
};

export default {
  PERMISSIONS,
  RESOURCE_PERMISSIONS,
  getResourcePermissions
};
