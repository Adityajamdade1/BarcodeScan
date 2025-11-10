import firebaseService from '../services/firebase.service.js';
import { 
  validateSale, 
  createSale, 
  getDateString,
  COLLECTION_NAME 
} from '../models/Sale.model.js';
import { 
  updateProductQuantity,
  COLLECTION_NAME as PRODUCT_COLLECTION 
} from '../models/Product.model.js';

/**
 * Create a new sale
 * Accessible by both Admin and Worker
 */
export const createSaleHandler = async (req, res) => {
  try {
    const saleData = {
      ...req.body,
      processedBy: req.user.uid,
      processedByName: req.user.name
    };

    // Validate sale data
    const validation = validateSale(saleData);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: validation.errors
        }
      });
    }

    // Check stock availability for all items
    for (const item of saleData.items) {
      const product = await firebaseService.getDocument(PRODUCT_COLLECTION, item.productId);
      
      if (!product) {
        return res.status(404).json({
          success: false,
          error: {
            message: `Product not found: ${item.productName}`
          }
        });
      }

      if (product.currentQuantity < item.quantity) {
        return res.status(400).json({
          success: false,
          error: {
            message: `Insufficient stock for ${item.productName}. Available: ${product.currentQuantity}, Requested: ${item.quantity}`
          }
        });
      }
    }

    // Get today's sales count for sale number generation
    const today = getDateString();
    const todaySales = await firebaseService.queryDocuments(
      COLLECTION_NAME,
      [['date', '==', today]]
    );

    // Create sale object
    const sale = createSale(saleData, todaySales.length);

    // Update product quantities
    for (const item of saleData.items) {
      const product = await firebaseService.getDocument(PRODUCT_COLLECTION, item.productId);
      const updatedProduct = updateProductQuantity(product, item.quantity);
      await firebaseService.updateDocument(PRODUCT_COLLECTION, item.productId, updatedProduct);
    }

    // Save sale to Firestore
    const savedSale = await firebaseService.createDocument(COLLECTION_NAME, sale);

    res.status(201).json({
      success: true,
      data: savedSale,
      message: 'Sale completed successfully'
    });
  } catch (error) {
    console.error('Create sale error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to process sale',
        details: error.message
      }
    });
  }
};

/**
 * Get all sales
 * Admin: all sales, Worker: own sales only
 */
export const getAllSales = async (req, res) => {
  try {
    const { startDate, endDate, limit } = req.query;
    const isAdmin = req.user.role === 'admin';

    // Fetch all sales with simple query (no composite index needed)
    const filters = {
      orderBy: ['timestamp', 'desc']
    };

    // Limit results if specified
    if (limit) {
      filters.limit = parseInt(limit) * 2; // Fetch more to account for filtering
    }

    let sales = await firebaseService.getDocuments(COLLECTION_NAME, filters);

    // Filter on server-side after fetching
    if (!isAdmin) {
      sales = sales.filter(sale => sale.processedBy === req.user.uid);
    }

    // Date range filter
    if (startDate) {
      sales = sales.filter(sale => sale.date >= startDate);
    }
    if (endDate) {
      sales = sales.filter(sale => sale.date <= endDate);
    }

    // Apply limit after filtering
    if (limit) {
      sales = sales.slice(0, parseInt(limit));
    }

    res.status(200).json({
      success: true,
      data: sales,
      count: sales.length
    });
  } catch (error) {
    console.error('Get all sales error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve sales',
        details: error.message
      }
    });
  }
};

/**
 * Get sale by ID
 */
export const getSaleById = async (req, res) => {
  try {
    const { id } = req.params;
    const sale = await firebaseService.getDocument(COLLECTION_NAME, id);

    if (!sale) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Sale not found'
        }
      });
    }

    // Workers can only view their own sales
    if (req.user.role !== 'admin' && sale.processedBy !== req.user.uid) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'Access denied. You can only view your own sales.'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: sale
    });
  } catch (error) {
    console.error('Get sale by ID error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve sale',
        details: error.message
      }
    });
  }
};

/**
 * Get worker's own sales
 */
export const getMySales = async (req, res) => {
  try {
    const { limit } = req.query;

    const filters = {
      where: [['processedBy', '==', req.user.uid]],
      orderBy: ['timestamp', 'desc']
    };

    if (limit) {
      filters.limit = parseInt(limit);
    }

    const sales = await firebaseService.getDocuments(COLLECTION_NAME, filters);

    res.status(200).json({
      success: true,
      data: sales,
      count: sales.length
    });
  } catch (error) {
    console.error('Get my sales error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve sales',
        details: error.message
      }
    });
  }
};

/**
 * Get daily sales
 */
export const getDailySales = async (req, res) => {
  try {
    const today = getDateString();
    const isAdmin = req.user.role === 'admin';

    const whereConditions = [['date', '==', today]];

    // Filter by user for workers
    if (!isAdmin) {
      whereConditions.push(['processedBy', '==', req.user.uid]);
    }

    const sales = await firebaseService.queryDocuments(COLLECTION_NAME, whereConditions);

    res.status(200).json({
      success: true,
      data: sales,
      count: sales.length
    });
  } catch (error) {
    console.error('Get daily sales error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve daily sales',
        details: error.message
      }
    });
  }
};

export default {
  createSaleHandler,
  getAllSales,
  getSaleById,
  getMySales,
  getDailySales
};
