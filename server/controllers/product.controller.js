import firebaseService from '../services/firebase.service.js';
import { generateUniqueBarcode } from '../services/barcode.service.js';
import { 
  validateProduct, 
  createProduct, 
  updateProduct,
  COLLECTION_NAME 
} from '../models/Product.model.js';

/**
 * Sanitize product name for use as document ID
 */
const sanitizeProductName = (name) => {
  return name
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')           // Replace spaces with hyphens
    .replace(/[^a-z0-9-]/g, '')     // Remove special characters
    .replace(/-+/g, '-')            // Replace multiple hyphens with single
    .replace(/^-|-$/g, '');         // Remove leading/trailing hyphens
};

/**
 * Create a new product
 * Admin only
 */
export const createProductHandler = async (req, res) => {
  try {
    const productData = req.body;
    const createdBy = req.user.uid;

    // Validate product data
    const validation = validateProduct(productData);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: validation.errors
        }
      });
    }

    // Sanitize product name for document ID
    const sanitizedName = sanitizeProductName(productData.name);
    
    // Check if product with this name already exists
    const existingProduct = await firebaseService.getDocument(COLLECTION_NAME, sanitizedName);
    if (existingProduct) {
      return res.status(409).json({
        success: false,
        error: {
          message: 'A product with this name already exists'
        }
      });
    }

    // Generate barcode if not provided (using product name)
    if (!productData.barcode) {
      productData.barcode = await generateUniqueBarcode(productData.name);
    } else {
      // Check if barcode already exists (if provided)
      const existingBarcode = await firebaseService.queryDocuments(
        COLLECTION_NAME,
        [['barcode', '==', productData.barcode]]
      );
      
      if (existingBarcode.length > 0) {
        return res.status(409).json({
          success: false,
          error: {
            message: 'A product with this barcode already exists'
          }
        });
      }
    }

    // Create product object
    const product = createProduct(productData, createdBy);

    // Save to Firestore with sanitized name as document ID
    const savedProduct = await firebaseService.createDocument(COLLECTION_NAME, product, sanitizedName);

    res.status(201).json({
      success: true,
      data: savedProduct,
      message: 'Product created successfully'
    });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to create product',
        details: error.message
      }
    });
  }
};

/**
 * Get all products
 * Accessible by both Admin and Worker
 */
export const getAllProducts = async (req, res) => {
  try {
    const { category, stockStatus, search, sortBy = 'name', order = 'asc' } = req.query;

    // Build filters
    const filters = { orderBy: [sortBy, order] };
    const whereConditions = [];

    if (category) {
      whereConditions.push(['category', '==', category]);
    }

    if (stockStatus) {
      whereConditions.push(['stockStatus', '==', stockStatus]);
    }

    if (whereConditions.length > 0) {
      filters.where = whereConditions;
    }

    // Get products from Firestore
    let products = await firebaseService.getDocuments(COLLECTION_NAME, filters);

    // Apply search filter (client-side since Firestore doesn't support full-text search)
    if (search) {
      const searchLower = search.toLowerCase();
      products = products.filter(product => 
        product.name.toLowerCase().includes(searchLower) ||
        product.category.toLowerCase().includes(searchLower) ||
        (product.barcode && product.barcode.includes(search))
      );
    }

    res.status(200).json({
      success: true,
      data: products,
      count: products.length
    });
  } catch (error) {
    console.error('Get all products error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve products',
        details: error.message
      }
    });
  }
};

/**
 * Get product by ID
 * Accessible by both Admin and Worker
 */
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;

    const product = await firebaseService.getDocument(COLLECTION_NAME, id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: product
    });
  } catch (error) {
    console.error('Get product by ID error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve product',
        details: error.message
      }
    });
  }
};

/**
 * Update product
 * Admin only
 */
export const updateProductHandler = async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Get existing product
    const existingProduct = await firebaseService.getDocument(COLLECTION_NAME, id);

    if (!existingProduct) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found'
        }
      });
    }

    // Prevent name changes (since name is the document ID)
    if (updates.name && updates.name !== existingProduct.name) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Product name cannot be changed after creation'
        }
      });
    }

    // Validate updates
    const productToValidate = { ...existingProduct, ...updates };
    const validation = validateProduct(productToValidate);
    if (!validation.valid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Validation failed',
          details: validation.errors
        }
      });
    }

    // Check if barcode is being changed and if it already exists
    if (updates.barcode && updates.barcode !== existingProduct.barcode) {
      const existingBarcode = await firebaseService.queryDocuments(
        COLLECTION_NAME,
        [['barcode', '==', updates.barcode]]
      );
      
      if (existingBarcode.length > 0 && existingBarcode[0].id !== id) {
        return res.status(409).json({
          success: false,
          error: {
            message: 'A product with this barcode already exists'
          }
        });
      }
    }

    // Update product
    const updatedProduct = updateProduct(existingProduct, updates);

    // Save to Firestore
    await firebaseService.updateDocument(COLLECTION_NAME, id, updatedProduct);

    res.status(200).json({
      success: true,
      data: { id, ...updatedProduct },
      message: 'Product updated successfully'
    });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to update product',
        details: error.message
      }
    });
  }
};

/**
 * Delete product
 * Admin only
 */
export const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;

    // Check if product exists
    const product = await firebaseService.getDocument(COLLECTION_NAME, id);

    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found'
        }
      });
    }

    // Delete from Firestore
    await firebaseService.deleteDocument(COLLECTION_NAME, id);

    res.status(200).json({
      success: true,
      message: 'Product deleted successfully'
    });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to delete product',
        details: error.message
      }
    });
  }
};

/**
 * Get product by barcode
 * Accessible by both Admin and Worker
 */
export const getProductByBarcode = async (req, res) => {
  try {
    const { code } = req.params;

    const products = await firebaseService.queryDocuments(
      COLLECTION_NAME,
      [['barcode', '==', code]]
    );

    if (products.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found with this barcode'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: products[0]
    });
  } catch (error) {
    console.error('Get product by barcode error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to retrieve product',
        details: error.message
      }
    });
  }
};

export default {
  createProductHandler,
  getAllProducts,
  getProductById,
  updateProductHandler,
  deleteProduct,
  getProductByBarcode
};
