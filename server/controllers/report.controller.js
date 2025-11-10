import firebaseService from '../services/firebase.service.js';
import { COLLECTION_NAME as SALES_COLLECTION } from '../models/Sale.model.js';
import { COLLECTION_NAME as PRODUCT_COLLECTION } from '../models/Product.model.js';
import {
  generateDailyReport,
  generateMonthlyReport,
  generateProductReport,
  generateOverallReport,
  generateDashboardStats,
  getMonthDateRange
} from '../models/Report.model.js';
import { getDateString } from '../models/Sale.model.js';

/**
 * Get daily report
 */
export const getDailyReport = async (req, res) => {
  try {
    const { date } = req.query;
    const reportDate = date || getDateString();
    const isAdmin = req.user.role === 'admin';
    const userId = isAdmin ? null : req.user.uid;

    // Get sales for the date
    const whereConditions = [['date', '==', reportDate]];
    const sales = await firebaseService.queryDocuments(SALES_COLLECTION, whereConditions);

    // Generate report
    const report = generateDailyReport(sales, reportDate, userId);

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Get daily report error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate daily report',
        details: error.message
      }
    });
  }
};

/**
 * Get monthly report
 */
export const getMonthlyReport = async (req, res) => {
  try {
    const { month, year } = req.query;
    const reportMonth = month ? parseInt(month) : new Date().getMonth() + 1;
    const reportYear = year ? parseInt(year) : new Date().getFullYear();
    const isAdmin = req.user.role === 'admin';
    const userId = isAdmin ? null : req.user.uid;

    // Get date range
    const { startDate, endDate } = getMonthDateRange(reportMonth, reportYear);

    // Get sales for the month
    const sales = await firebaseService.queryDocuments(
      SALES_COLLECTION,
      [
        ['date', '>=', startDate],
        ['date', '<=', endDate]
      ]
    );

    // Generate report (filtered by user if worker)
    const report = generateMonthlyReport(sales, reportMonth, reportYear, userId);

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Get monthly report error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate monthly report',
        details: error.message
      }
    });
  }
};

/**
 * Get product report (Admin only)
 */
export const getProductReport = async (req, res) => {
  try {
    const { id } = req.params;

    // Get product
    const product = await firebaseService.getDocument(PRODUCT_COLLECTION, id);
    if (!product) {
      return res.status(404).json({
        success: false,
        error: {
          message: 'Product not found'
        }
      });
    }

    // Get all sales
    const allSales = await firebaseService.getDocuments(SALES_COLLECTION, {});

    // Generate report
    const report = generateProductReport(product, allSales);

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Get product report error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate product report',
        details: error.message
      }
    });
  }
};

/**
 * Get overall report
 */
export const getOverallReport = async (req, res) => {
  try {
    const isAdmin = req.user.role === 'admin';
    const userId = isAdmin ? null : req.user.uid;

    // Get all sales and products
    const sales = await firebaseService.getDocuments(SALES_COLLECTION, {});
    const products = await firebaseService.getDocuments(PRODUCT_COLLECTION, {});

    // Generate report (filtered by user if worker)
    const report = generateOverallReport(sales, products, userId);

    res.status(200).json({
      success: true,
      data: report
    });
  } catch (error) {
    console.error('Get overall report error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate overall report',
        details: error.message
      }
    });
  }
};

/**
 * Get dashboard stats
 */
export const getDashboardStats = async (req, res) => {
  try {
    const today = getDateString();

    // Get all products and today's sales
    const products = await firebaseService.getDocuments(PRODUCT_COLLECTION, {});
    const todaySales = await firebaseService.queryDocuments(
      SALES_COLLECTION,
      [['date', '==', today]]
    );

    // Generate stats
    const stats = generateDashboardStats(products, todaySales);

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Get dashboard stats error:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Failed to generate dashboard stats',
        details: error.message
      }
    });
  }
};

export default {
  getDailyReport,
  getMonthlyReport,
  getProductReport,
  getOverallReport,
  getDashboardStats
};
