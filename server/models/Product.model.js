/**
 * Product Model
 * Represents a product in the inventory
 */

/**
 * Product schema structure
 */
export const ProductSchema = {
  id: 'string',               // Auto-generated ID
  name: 'string',             // Product name
  category: 'string',         // Product category
  barcode: 'string',          // Unique barcode (unique)
  initialQuantity: 'number',  // Starting quantity
  currentQuantity: 'number',  // Current stock level
  pricePerUnit: 'number',     // Price per unit (₹)
  totalValue: 'number',       // currentQuantity × pricePerUnit
  stockStatus: 'string',      // 'in_stock' | 'low_stock' | 'sold_out'
  lowStockThreshold: 'number',// 10% of initialQuantity
  createdAt: 'timestamp',     // Creation date
  createdBy: 'string',        // UID of admin who created
  updatedAt: 'timestamp'      // Last update date
};

/**
 * Stock status constants
 */
export const STOCK_STATUS = {
  IN_STOCK: 'in_stock',
  LOW_STOCK: 'low_stock',
  SOLD_OUT: 'sold_out'
};

/**
 * Calculate stock status based on quantity
 * @param {number} currentQuantity - Current quantity
 * @param {number} lowStockThreshold - Low stock threshold
 * @returns {string} Stock status
 */
export const calculateStockStatus = (currentQuantity, lowStockThreshold) => {
  if (currentQuantity === 0) {
    return STOCK_STATUS.SOLD_OUT;
  } else if (currentQuantity <= lowStockThreshold) {
    return STOCK_STATUS.LOW_STOCK;
  } else {
    return STOCK_STATUS.IN_STOCK;
  }
};

/**
 * Calculate total value
 * @param {number} quantity - Quantity
 * @param {number} pricePerUnit - Price per unit
 * @returns {number} Total value
 */
export const calculateTotalValue = (quantity, pricePerUnit) => {
  return quantity * pricePerUnit;
};

/**
 * Calculate low stock threshold (10% of initial quantity)
 * @param {number} initialQuantity - Initial quantity
 * @returns {number} Low stock threshold
 */
export const calculateLowStockThreshold = (initialQuantity) => {
  return Math.ceil(initialQuantity * 0.1);
};

/**
 * Validate product data
 * @param {Object} productData - Product data to validate
 * @returns {Object} { valid: boolean, errors: Array }
 */
export const validateProduct = (productData) => {
  const errors = [];

  // Required fields
  if (!productData.name || typeof productData.name !== 'string') {
    errors.push('Product name is required and must be a string');
  } else if (productData.name.trim().length < 2) {
    errors.push('Product name must be at least 2 characters long');
  }

  if (!productData.category || typeof productData.category !== 'string') {
    errors.push('Category is required and must be a string');
  }

  if (productData.initialQuantity === undefined || typeof productData.initialQuantity !== 'number') {
    errors.push('Initial quantity is required and must be a number');
  } else if (productData.initialQuantity < 0) {
    errors.push('Initial quantity cannot be negative');
  } else if (!Number.isInteger(productData.initialQuantity)) {
    errors.push('Initial quantity must be a whole number');
  }

  if (productData.pricePerUnit === undefined || typeof productData.pricePerUnit !== 'number') {
    errors.push('Price per unit is required and must be a number');
  } else if (productData.pricePerUnit <= 0) {
    errors.push('Price per unit must be greater than 0');
  }

  // Optional fields validation
  if (productData.currentQuantity !== undefined) {
    if (typeof productData.currentQuantity !== 'number') {
      errors.push('Current quantity must be a number');
    } else if (productData.currentQuantity < 0) {
      errors.push('Current quantity cannot be negative');
    } else if (!Number.isInteger(productData.currentQuantity)) {
      errors.push('Current quantity must be a whole number');
    }
  }

  if (productData.barcode && typeof productData.barcode !== 'string') {
    errors.push('Barcode must be a string');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Create a new product object with calculated fields
 * @param {Object} productData - Product data
 * @param {string} createdBy - UID of user creating the product
 * @returns {Object} Product object
 */
export const createProduct = (productData, createdBy) => {
  const now = new Date().toISOString();
  const initialQuantity = productData.initialQuantity;
  const currentQuantity = productData.currentQuantity !== undefined 
    ? productData.currentQuantity 
    : initialQuantity;
  const lowStockThreshold = calculateLowStockThreshold(initialQuantity);
  const totalValue = calculateTotalValue(currentQuantity, productData.pricePerUnit);
  const stockStatus = calculateStockStatus(currentQuantity, lowStockThreshold);

  return {
    name: productData.name.trim(),
    category: productData.category.trim(),
    barcode: productData.barcode || null,
    initialQuantity,
    currentQuantity,
    pricePerUnit: productData.pricePerUnit,
    totalValue,
    stockStatus,
    lowStockThreshold,
    createdBy,
    createdAt: now,
    updatedAt: now
  };
};

/**
 * Update product object
 * @param {Object} existingProduct - Existing product data
 * @param {Object} updates - Updates to apply
 * @returns {Object} Updated product object
 */
export const updateProduct = (existingProduct, updates) => {
  const updatedProduct = { ...existingProduct };

  // Update allowed fields
  if (updates.name !== undefined) {
    updatedProduct.name = updates.name.trim();
  }
  if (updates.category !== undefined) {
    updatedProduct.category = updates.category.trim();
  }
  if (updates.pricePerUnit !== undefined) {
    updatedProduct.pricePerUnit = updates.pricePerUnit;
  }
  if (updates.currentQuantity !== undefined) {
    updatedProduct.currentQuantity = updates.currentQuantity;
  }
  if (updates.initialQuantity !== undefined) {
    updatedProduct.initialQuantity = updates.initialQuantity;
    updatedProduct.lowStockThreshold = calculateLowStockThreshold(updates.initialQuantity);
  }

  // Recalculate derived fields
  updatedProduct.totalValue = calculateTotalValue(
    updatedProduct.currentQuantity,
    updatedProduct.pricePerUnit
  );
  updatedProduct.stockStatus = calculateStockStatus(
    updatedProduct.currentQuantity,
    updatedProduct.lowStockThreshold
  );
  updatedProduct.updatedAt = new Date().toISOString();

  return updatedProduct;
};

/**
 * Update product quantity (for sales)
 * @param {Object} product - Product object
 * @param {number} quantitySold - Quantity sold
 * @returns {Object} Updated product object
 */
export const updateProductQuantity = (product, quantitySold) => {
  const newQuantity = product.currentQuantity - quantitySold;
  
  if (newQuantity < 0) {
    throw new Error('Insufficient stock. Cannot sell more than available quantity.');
  }

  return updateProduct(product, { currentQuantity: newQuantity });
};

/**
 * Check if product has sufficient stock
 * @param {Object} product - Product object
 * @param {number} requestedQuantity - Requested quantity
 * @returns {boolean}
 */
export const hasSufficientStock = (product, requestedQuantity) => {
  return product.currentQuantity >= requestedQuantity;
};

/**
 * Check if product is low on stock
 * @param {Object} product - Product object
 * @returns {boolean}
 */
export const isLowStock = (product) => {
  return product.stockStatus === STOCK_STATUS.LOW_STOCK;
};

/**
 * Check if product is sold out
 * @param {Object} product - Product object
 * @returns {boolean}
 */
export const isSoldOut = (product) => {
  return product.stockStatus === STOCK_STATUS.SOLD_OUT;
};

/**
 * Check if product is in stock
 * @param {Object} product - Product object
 * @returns {boolean}
 */
export const isInStock = (product) => {
  return product.stockStatus === STOCK_STATUS.IN_STOCK;
};

/**
 * Firestore collection name
 */
export const COLLECTION_NAME = 'products';

/**
 * Firestore indexes required for this collection
 */
export const REQUIRED_INDEXES = [
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'barcode', order: 'ASCENDING' }
    ]
  },
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'stockStatus', order: 'ASCENDING' },
      { fieldPath: 'name', order: 'ASCENDING' }
    ]
  },
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'category', order: 'ASCENDING' },
      { fieldPath: 'name', order: 'ASCENDING' }
    ]
  },
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'createdAt', order: 'DESCENDING' }
    ]
  }
];

export default {
  ProductSchema,
  STOCK_STATUS,
  calculateStockStatus,
  calculateTotalValue,
  calculateLowStockThreshold,
  validateProduct,
  createProduct,
  updateProduct,
  updateProductQuantity,
  hasSufficientStock,
  isLowStock,
  isSoldOut,
  isInStock,
  COLLECTION_NAME,
  REQUIRED_INDEXES
};
