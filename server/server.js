import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { initializeFirebase } from './config/firebase.config.js';
import authRoutes from './routes/auth.routes.js';
import productRoutes from './routes/product.routes.js';
import barcodeRoutes from './routes/barcode.routes.js';
import salesRoutes from './routes/sales.routes.js';
import reportRoutes from './routes/report.routes.js';
import userRoutes from './routes/user.routes.js';

// Load environment variables
dotenv.config();

// Initialize Firebase Admin
try {
  initializeFirebase();
  console.log('✓ Firebase Admin SDK initialized successfully');
} catch (error) {
  console.error('✗ Failed to initialize Firebase Admin SDK:', error.message);
  console.error('⚠️  Server will start but Firebase features will not work');
  console.error('Please set up Firebase credentials to enable authentication');
}

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Basic health check route
app.get('/health', (_req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/barcode', barcodeRoutes);
app.use('/api/sales', salesRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/users', userRoutes);

// Error handling middleware will be added here

// Start server
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});

export default app;
