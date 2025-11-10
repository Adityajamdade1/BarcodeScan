import { getAuth } from '../config/firebase.config.js';
import firebaseService from '../services/firebase.service.js';

/**
 * Check if Firebase is initialized
 */
const checkFirebaseInitialized = () => {
  try {
    getAuth();
    return true;
  } catch (error) {
    return false;
  }
};

/**
 * Register a new user
 * Creates user document in Firestore after Firebase Auth registration
 */
export const register = async (req, res) => {
  try {
    // Check Firebase initialization
    if (!checkFirebaseInitialized()) {
      return res.status(503).json({
        success: false,
        error: {
          message: 'Firebase service not available',
          details: 'Please configure Firebase Admin credentials. See FIREBASE_ADMIN_SETUP.md for instructions.'
        }
      });
    }

    const { email, name, role = 'admin', uid } = req.body;

    // Validate required fields
    if (!email || !name || !uid) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Email, name, and uid are required'
        }
      });
    }

    // Validate role
    if (!['admin', 'worker'].includes(role)) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Role must be either admin or worker'
        }
      });
    }

    console.log('Registration attempt for:', { email, name, role, uid });

    // Check if user already exists in Firestore
    const existingUser = await firebaseService.documentExists('users', uid);
    if (existingUser) {
      console.log('User already exists in Firestore:', uid);
      return res.status(409).json({
        success: false,
        error: {
          message: 'User already registered'
        }
      });
    }

    // Create user document in Firestore
    const userData = {
      email,
      name,
      role,
      isActive: true,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString()
    };

    console.log('Creating user document in Firestore...');
    const createdDoc = await firebaseService.createDocument('users', userData, uid);
    console.log('User document created successfully:', createdDoc.id);

    res.status(201).json({
      success: true,
      data: {
        uid,
        ...userData
      },
      message: 'User registered successfully'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Registration failed',
        details: error.message
      }
    });
  }
};

/**
 * Login user
 * Updates last login timestamp
 */
export const login = async (req, res) => {
  try {
    // Check Firebase initialization
    if (!checkFirebaseInitialized()) {
      return res.status(503).json({
        success: false,
        error: {
          message: 'Firebase service not available',
          details: 'Please configure Firebase Admin credentials. See FIREBASE_ADMIN_SETUP.md for instructions.'
        }
      });
    }

    const { email } = req.body;

    if (!email) {
      return res.status(400).json({
        success: false,
        error: {
          message: 'Email is required'
        }
      });
    }

    console.log('Login attempt for email:', email);

    // Get user from Firebase Auth using email
    const auth = getAuth();
    let userRecord;
    
    try {
      userRecord = await auth.getUserByEmail(email);
      console.log('User found in Firebase Auth:', userRecord.uid);
    } catch (authError) {
      console.error('Firebase Auth error:', authError.code, authError.message);
      
      if (authError.code === 'auth/user-not-found') {
        return res.status(404).json({
          success: false,
          error: {
            message: 'No user found with this email'
          }
        });
      }
      throw authError;
    }

    // Get user details from Firestore
    console.log('Fetching user document from Firestore for UID:', userRecord.uid);
    const userDoc = await firebaseService.getDocument('users', userRecord.uid);
    console.log('User document from Firestore:', userDoc ? 'Found' : 'Not found');

    if (!userDoc) {
      console.error('User exists in Auth but not in Firestore. UID:', userRecord.uid);
      return res.status(404).json({
        success: false,
        error: {
          message: 'User profile not found. Please contact support.',
          details: 'User exists in authentication but profile data is missing'
        }
      });
    }

    // Check if user is active
    if (userDoc.isActive === false) {
      return res.status(403).json({
        success: false,
        error: {
          message: 'User account is deactivated'
        }
      });
    }

    // Update last login timestamp
    await firebaseService.updateDocument('users', userRecord.uid, {
      lastLogin: new Date().toISOString()
    });

    console.log('Login successful for user:', userRecord.uid);

    res.status(200).json({
      success: true,
      data: {
        uid: userRecord.uid,
        ...userDoc,
        lastLogin: new Date().toISOString()
      },
      message: 'Login successful'
    });
  } catch (error) {
    console.error('Login error:', error);
    console.error('Error stack:', error.stack);
    
    if (error.code === 'auth/user-not-found') {
      return res.status(404).json({
        success: false,
        error: {
          message: 'No user found with this email'
        }
      });
    }

    res.status(500).json({
      success: false,
      error: {
        message: 'Login failed',
        details: error.message
      }
    });
  }
};

/**
 * Logout user
 * Note: Token invalidation is handled client-side
 */
export const logout = async (req, res) => {
  try {
    res.status(200).json({
      success: true,
      message: 'Logout successful'
    });
  } catch (error) {
    console.error('Logout error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Logout failed',
        details: error.message
      }
    });
  }
};

/**
 * Get current user details
 * Requires authentication middleware
 */
export const getCurrentUser = async (req, res) => {
  try {
    // User is already attached by auth middleware
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: {
          message: 'User not authenticated'
        }
      });
    }

    res.status(200).json({
      success: true,
      data: req.user
    });
  } catch (error) {
    console.error('Get current user error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to get user details',
        details: error.message
      }
    });
  }
};

export default {
  register,
  login,
  logout,
  getCurrentUser
};
