import bwipjs from 'bwip-js';
import firebaseService from './firebase.service.js';

/**
 * Generate a unique barcode from product name
 * @param {string} productName - Product name to generate barcode from
 * @returns {Promise<string>} Unique barcode
 */
export const generateUniqueBarcode = async (productName = '') => {
  let isUnique = false;
  let barcode = '';
  let attempts = 0;
  const maxAttempts = 10;

  while (!isUnique && attempts < maxAttempts) {
    // Generate barcode from product name or random if no name provided
    if (productName && attempts === 0) {
      barcode = generateBarcodeFromName(productName);
    } else {
      barcode = generateRandomBarcode();
    }
    
    // Check if barcode exists in database
    const existingProducts = await firebaseService.queryDocuments(
      'products',
      [['barcode', '==', barcode]]
    );
    
    if (existingProducts.length === 0) {
      isUnique = true;
    }
    
    attempts++;
  }

  if (!isUnique) {
    throw new Error('Failed to generate unique barcode after multiple attempts');
  }

  return barcode;
};

/**
 * Generate barcode from product name
 * @param {string} name - Product name
 * @returns {string} Barcode generated from name
 */
const generateBarcodeFromName = (name) => {
  // Convert name to uppercase and remove special characters
  const cleanName = name.toUpperCase().replace(/[^A-Z0-9]/g, '');
  
  // Create a hash from the name
  let hash = 0;
  for (let i = 0; i < cleanName.length; i++) {
    const char = cleanName.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  
  // Convert hash to positive number and get 12 digits
  const positiveHash = Math.abs(hash);
  let barcode = String(positiveHash).padStart(12, '0').substring(0, 12);
  
  // Add timestamp to make it more unique
  const timestamp = Date.now().toString().slice(-4);
  barcode = barcode.substring(0, 8) + timestamp;
  
  // Calculate and add check digit
  const checkDigit = calculateEAN13CheckDigit(barcode);
  return barcode + checkDigit;
};

/**
 * Generate random barcode number
 * @returns {string} Random barcode
 */
const generateRandomBarcode = () => {
  // Generate 12 random digits
  let barcode = '';
  for (let i = 0; i < 12; i++) {
    barcode += Math.floor(Math.random() * 10);
  }
  
  // Calculate check digit (EAN-13)
  const checkDigit = calculateEAN13CheckDigit(barcode);
  return barcode + checkDigit;
};

/**
 * Calculate EAN-13 check digit
 * @param {string} barcode - 12-digit barcode
 * @returns {number} Check digit
 */
const calculateEAN13CheckDigit = (barcode) => {
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(barcode[i]);
    sum += (i % 2 === 0) ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit;
};

/**
 * Create barcode image
 * @param {string} code - Barcode value
 * @param {Object} options - Image options
 * @returns {Promise<Buffer>} Barcode image buffer
 */
export const createBarcodeImage = async (code, options = {}) => {
  try {
    const defaultOptions = {
      bcid: 'ean13',        // Barcode type
      text: code,           // Barcode value
      scale: 3,             // Scaling factor
      height: 10,           // Bar height in mm
      includetext: true,    // Show text below barcode
      textxalign: 'center'  // Center text
    };

    const barcodeOptions = { ...defaultOptions, ...options };

    // Generate barcode image
    const png = await bwipjs.toBuffer(barcodeOptions);
    
    return png;
  } catch (error) {
    console.error('Barcode image generation error:', error);
    throw new Error('Failed to generate barcode image');
  }
};

/**
 * Validate barcode format
 * @param {string} code - Barcode to validate
 * @returns {boolean} Is valid
 */
export const validateBarcodeFormat = (code) => {
  // Check if barcode is 13 digits
  if (!/^\d{13}$/.test(code)) {
    return false;
  }

  // Validate EAN-13 check digit
  const checkDigit = parseInt(code[12]);
  const calculatedCheckDigit = calculateEAN13CheckDigit(code.substring(0, 12));
  
  return checkDigit === calculatedCheckDigit;
};

/**
 * Check if barcode is unique
 * @param {string} code - Barcode to check
 * @returns {Promise<boolean>} Is unique
 */
export const isBarcodeUnique = async (code) => {
  const existingProducts = await firebaseService.queryDocuments(
    'products',
    [['barcode', '==', code]]
  );
  
  return existingProducts.length === 0;
};

export default {
  generateUniqueBarcode,
  createBarcodeImage,
  validateBarcodeFormat,
  isBarcodeUnique
};
