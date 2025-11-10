import { 
  generateUniqueBarcode, 
  createBarcodeImage, 
  validateBarcodeFormat,
  isBarcodeUnique 
} from '../services/barcode.service.js';

/**
 * Generate a new unique barcode
 */
export const generateBarcode = async (_req, res) => {
  try {
    const barcode = await generateUniqueBarcode();
    
    res.status(200).json({
      success: true,
      data: { barcode },
      message: 'Barcode generated successfully'
    });
  } catch (error) {
    console.error('Generate barcode error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate barcode',
        details: error.message
      }
    });
  }
};

/**
 * Validate barcode format and uniqueness
 */
export const validateBarcode = async (req, res) => {
  try {
    const { code } = req.params;

    // Validate format
    const isValidFormat = validateBarcodeFormat(code);
    if (!isValidFormat) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Invalid barcode format. Must be 13 digits with valid check digit.'
        }
      });
    }

    // Check uniqueness
    const isUnique = await isBarcodeUnique(code);

    res.status(200).json({
      success: true,
      data: {
        code,
        isValid: true,
        isUnique
      }
    });
  } catch (error) {
    console.error('Validate barcode error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to validate barcode',
        details: error.message
      }
    });
  }
};

/**
 * Generate barcode image
 */
export const generateBarcodeImage = async (req, res) => {
  try {
    const { code } = req.params;

    // Validate format
    if (!validateBarcodeFormat(code)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Invalid barcode format'
        }
      });
    }

    // Generate image
    const imageBuffer = await createBarcodeImage(code);

    // Send image
    res.setHeader('Content-Type', 'image/png');
    res.setHeader('Content-Disposition', `inline; filename="barcode-${code}.png"`);
    res.send(imageBuffer);
  } catch (error) {
    console.error('Generate barcode image error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate barcode image',
        details: error.message
      }
    });
  }
};

export default {
  generateBarcode,
  validateBarcode,
  generateBarcodeImage
};
