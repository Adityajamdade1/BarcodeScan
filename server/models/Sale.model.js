/**
 * Sale Model
 * Represents a sales transaction
 */

/**
 * Sale schema structure
 */
export const SaleSchema = {
  id: 'string',               // Auto-generated ID
  saleNumber: 'string',       // Human-readable sale number (e.g., SALE-20231108-001)
  items: 'array',             // Array of sold items
  totalAmount: 'number',      // Sum of all subtotals
  processedBy: 'string',      // UID of user who processed
  processedByName: 'string',  // Name of user who processed
  customerName: 'string',     // Optional customer name
  timestamp: 'timestamp',     // Sale date and time
  date: 'string',             // Date in YYYY-MM-DD format
  invoiceGenerated: 'boolean' // Invoice generation status
};

/**
 * Sale item structure
 */
export const SaleItemSchema = {
  productId: 'string',
  productName: 'string',
  barcode: 'string',
  quantity: 'number',
  pricePerUnit: 'number',
  subtotal: 'number'          // quantity × pricePerUnit
};

/**
 * Generate sale number
 * Format: SALE-YYYYMMDD-XXX
 * @param {number} dailyCount - Number of sales today
 * @returns {string} Sale number
 */
export const generateSaleNumber = (dailyCount = 0) => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const count = String(dailyCount + 1).padStart(3, '0');
  
  return `SALE-${year}${month}${day}-${count}`;
};

/**
 * Get date string in YYYY-MM-DD format
 * @param {Date} date - Date object
 * @returns {string} Date string
 */
export const getDateString = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Calculate item subtotal
 * @param {number} quantity - Quantity
 * @param {number} pricePerUnit - Price per unit
 * @returns {number} Subtotal
 */
export const calculateSubtotal = (quantity, pricePerUnit) => {
  return quantity * pricePerUnit;
};

/**
 * Calculate total amount from items
 * @param {Array} items - Array of sale items
 * @returns {number} Total amount
 */
export const calculateTotalAmount = (items) => {
  return items.reduce((total, item) => total + item.subtotal, 0);
};

/**
 * Validate sale item
 * @param {Object} item - Sale item to validate
 * @returns {Object} { valid: boolean, errors: Array }
 */
export const validateSaleItem = (item) => {
  const errors = [];

  if (!item.productId || typeof item.productId !== 'string') {
    errors.push('Product ID is required and must be a string');
  }

  if (!item.productName || typeof item.productName !== 'string') {
    errors.push('Product name is required and must be a string');
  }

  if (item.quantity === undefined || typeof item.quantity !== 'number') {
    errors.push('Quantity is required and must be a number');
  } else if (item.quantity <= 0) {
    errors.push('Quantity must be greater than 0');
  } else if (!Number.isInteger(item.quantity)) {
    errors.push('Quantity must be a whole number');
  }

  if (item.pricePerUnit === undefined || typeof item.pricePerUnit !== 'number') {
    errors.push('Price per unit is required and must be a number');
  } else if (item.pricePerUnit <= 0) {
    errors.push('Price per unit must be greater than 0');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Validate sale data
 * @param {Object} saleData - Sale data to validate
 * @returns {Object} { valid: boolean, errors: Array }
 */
export const validateSale = (saleData) => {
  const errors = [];

  // Required fields
  if (!saleData.items || !Array.isArray(saleData.items)) {
    errors.push('Items array is required');
  } else if (saleData.items.length === 0) {
    errors.push('Sale must have at least one item');
  } else {
    // Validate each item
    saleData.items.forEach((item, index) => {
      const itemValidation = validateSaleItem(item);
      if (!itemValidation.valid) {
        errors.push(`Item ${index + 1}: ${itemValidation.errors.join(', ')}`);
      }
    });
  }

  if (!saleData.processedBy || typeof saleData.processedBy !== 'string') {
    errors.push('ProcessedBy (user ID) is required and must be a string');
  }

  if (!saleData.processedByName || typeof saleData.processedByName !== 'string') {
    errors.push('ProcessedByName is required and must be a string');
  }

  // Optional fields validation
  if (saleData.customerName && typeof saleData.customerName !== 'string') {
    errors.push('Customer name must be a string');
  }

  return {
    valid: errors.length === 0,
    errors
  };
};

/**
 * Create a sale item object
 * @param {Object} itemData - Item data
 * @returns {Object} Sale item object
 */
export const createSaleItem = (itemData) => {
  const subtotal = calculateSubtotal(itemData.quantity, itemData.pricePerUnit);
  
  return {
    productId: itemData.productId,
    productName: itemData.productName,
    barcode: itemData.barcode || null,
    quantity: itemData.quantity,
    pricePerUnit: itemData.pricePerUnit,
    subtotal
  };
};

/**
 * Create a new sale object
 * @param {Object} saleData - Sale data
 * @param {number} dailyCount - Number of sales today (for sale number generation)
 * @returns {Object} Sale object
 */
export const createSale = (saleData, dailyCount = 0) => {
  const now = new Date();
  const timestamp = now.toISOString();
  const date = getDateString(now);
  const saleNumber = generateSaleNumber(dailyCount);

  // Process items and calculate subtotals
  const items = saleData.items.map(item => createSaleItem(item));
  const totalAmount = calculateTotalAmount(items);

  return {
    saleNumber,
    items,
    totalAmount,
    processedBy: saleData.processedBy,
    processedByName: saleData.processedByName,
    customerName: saleData.customerName || null,
    timestamp,
    date,
    invoiceGenerated: false
  };
};

/**
 * Mark invoice as generated
 * @param {Object} sale - Sale object
 * @returns {Object} Updated sale object
 */
export const markInvoiceGenerated = (sale) => {
  return {
    ...sale,
    invoiceGenerated: true
  };
};

/**
 * Get sales summary
 * @param {Array} sales - Array of sales
 * @returns {Object} Summary object
 */
export const getSalesSummary = (sales) => {
  const totalSales = sales.length;
  const totalRevenue = sales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const totalItemsSold = sales.reduce((sum, sale) => {
    return sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  return {
    totalSales,
    totalRevenue,
    totalItemsSold,
    averageSaleValue: totalSales > 0 ? totalRevenue / totalSales : 0
  };
};

/**
 * Get product breakdown from sales
 * @param {Array} sales - Array of sales
 * @returns {Array} Product breakdown
 */
export const getProductBreakdown = (sales) => {
  const productMap = new Map();

  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (productMap.has(item.productId)) {
        const existing = productMap.get(item.productId);
        existing.quantitySold += item.quantity;
        existing.revenue += item.subtotal;
      } else {
        productMap.set(item.productId, {
          productId: item.productId,
          productName: item.productName,
          quantitySold: item.quantity,
          revenue: item.subtotal
        });
      }
    });
  });

  return Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue);
};

/**
 * Filter sales by date range
 * @param {Array} sales - Array of sales
 * @param {string} startDate - Start date (YYYY-MM-DD)
 * @param {string} endDate - End date (YYYY-MM-DD)
 * @returns {Array} Filtered sales
 */
export const filterSalesByDateRange = (sales, startDate, endDate) => {
  return sales.filter(sale => {
    return sale.date >= startDate && sale.date <= endDate;
  });
};

/**
 * Filter sales by user
 * @param {Array} sales - Array of sales
 * @param {string} userId - User ID
 * @returns {Array} Filtered sales
 */
export const filterSalesByUser = (sales, userId) => {
  return sales.filter(sale => sale.processedBy === userId);
};

/**
 * Firestore collection name
 */
export const COLLECTION_NAME = 'sales';

/**
 * Firestore indexes required for this collection
 */
export const REQUIRED_INDEXES = [
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'processedBy', order: 'ASCENDING' },
      { fieldPath: 'timestamp', order: 'DESCENDING' }
    ]
  },
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'date', order: 'ASCENDING' },
      { fieldPath: 'timestamp', order: 'DESCENDING' }
    ]
  },
  {
    collectionGroup: COLLECTION_NAME,
    fields: [
      { fieldPath: 'timestamp', order: 'DESCENDING' }
    ]
  }
];

export default {
  SaleSchema,
  SaleItemSchema,
  generateSaleNumber,
  getDateString,
  calculateSubtotal,
  calculateTotalAmount,
  validateSaleItem,
  validateSale,
  createSaleItem,
  createSale,
  markInvoiceGenerated,
  getSalesSummary,
  getProductBreakdown,
  filterSalesByDateRange,
  filterSalesByUser,
  COLLECTION_NAME,
  REQUIRED_INDEXES
};
