/**
 * Report Model
 * Structures for different report types (computed from sales and products data)
 */

/**
 * Daily Report structure
 */
export const DailyReportSchema = {
  date: 'string',             // YYYY-MM-DD
  totalSales: 'number',       // Number of transactions
  totalRevenue: 'number',     // Total amount (₹)
  productsSold: 'number',     // Total units sold
  productBreakdown: 'array',  // Sales by product
  processedBy: 'string'       // UID (for worker reports, null for admin)
};

/**
 * Monthly Report structure
 */
export const MonthlyReportSchema = {
  month: 'number',            // 1-12
  year: 'number',
  totalSales: 'number',
  totalRevenue: 'number',
  bestSellers: 'array',       // Top products
  dailyBreakdown: 'array'     // Sales per day
};

/**
 * Product Report structure
 */
export const ProductReportSchema = {
  productId: 'string',
  productName: 'string',
  salesHistory: 'array',      // All sales of this product
  totalQuantitySold: 'number',
  totalRevenue: 'number',
  currentStock: 'number',
  stockValue: 'number'
};

/**
 * Overall Report structure
 */
export const OverallReportSchema = {
  allTimeSales: 'number',
  allTimeRevenue: 'number',
  totalProducts: 'number',
  activeProducts: 'number',
  soldOutProducts: 'number',
  lowStockProducts: 'number',
  topProducts: 'array',       // Best sellers all-time
  inventoryValue: 'number',   // Total value of all stock
  salesTrend: 'array'         // Monthly trend data
};

/**
 * Dashboard Stats structure
 */
export const DashboardStatsSchema = {
  totalProducts: 'number',
  totalSales: 'number',
  lowStockCount: 'number',
  todayRevenue: 'number',
  lowStockProducts: 'array'
};

/**
 * Product breakdown item structure
 */
export const ProductBreakdownSchema = {
  productId: 'string',
  productName: 'string',
  quantitySold: 'number',
  revenue: 'number'
};

/**
 * Generate daily report
 * @param {Array} sales - Sales for the day
 * @param {string} date - Date in YYYY-MM-DD format
 * @param {string} userId - User ID (null for admin, specific for worker)
 * @returns {Object} Daily report
 */
export const generateDailyReport = (sales, date, userId = null) => {
  const filteredSales = userId 
    ? sales.filter(sale => sale.processedBy === userId)
    : sales;

  const totalSales = filteredSales.length;
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  const productsSold = filteredSales.reduce((sum, sale) => {
    return sum + sale.items.reduce((itemSum, item) => itemSum + item.quantity, 0);
  }, 0);

  // Product breakdown
  const productMap = new Map();
  filteredSales.forEach(sale => {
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

  const productBreakdown = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue);

  return {
    date,
    totalSales,
    totalRevenue,
    productsSold,
    productBreakdown,
    processedBy: userId
  };
};

/**
 * Generate monthly report
 * @param {Array} sales - Sales for the month
 * @param {number} month - Month (1-12)
 * @param {number} year - Year
 * @param {string} userId - User ID (null for admin, specific for worker)
 * @returns {Object} Monthly report
 */
export const generateMonthlyReport = (sales, month, year, userId = null) => {
  const filteredSales = userId 
    ? sales.filter(sale => sale.processedBy === userId)
    : sales;

  const totalSales = filteredSales.length;
  const totalRevenue = filteredSales.reduce((sum, sale) => sum + sale.totalAmount, 0);

  // Best sellers
  const productMap = new Map();
  filteredSales.forEach(sale => {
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

  const bestSellers = Array.from(productMap.values())
    .sort((a, b) => b.quantitySold - a.quantitySold)
    .slice(0, 10); // Top 10

  // Daily breakdown
  const dailyMap = new Map();
  filteredSales.forEach(sale => {
    const date = sale.date;
    if (dailyMap.has(date)) {
      const existing = dailyMap.get(date);
      existing.sales += 1;
      existing.revenue += sale.totalAmount;
    } else {
      dailyMap.set(date, {
        date,
        sales: 1,
        revenue: sale.totalAmount
      });
    }
  });

  const dailyBreakdown = Array.from(dailyMap.values())
    .sort((a, b) => a.date.localeCompare(b.date));

  return {
    month,
    year,
    totalSales,
    totalRevenue,
    bestSellers,
    dailyBreakdown
  };
};

/**
 * Generate product report
 * @param {Object} product - Product object
 * @param {Array} sales - All sales containing this product
 * @returns {Object} Product report
 */
export const generateProductReport = (product, sales) => {
  const salesHistory = [];
  let totalQuantitySold = 0;
  let totalRevenue = 0;

  sales.forEach(sale => {
    sale.items.forEach(item => {
      if (item.productId === product.id) {
        salesHistory.push({
          saleId: sale.id,
          saleNumber: sale.saleNumber,
          date: sale.date,
          timestamp: sale.timestamp,
          quantity: item.quantity,
          amount: item.subtotal,
          processedBy: sale.processedByName
        });
        totalQuantitySold += item.quantity;
        totalRevenue += item.subtotal;
      }
    });
  });

  // Sort by date descending
  salesHistory.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

  return {
    productId: product.id,
    productName: product.name,
    category: product.category,
    barcode: product.barcode,
    salesHistory,
    totalQuantitySold,
    totalRevenue,
    currentStock: product.currentQuantity,
    stockValue: product.totalValue,
    stockStatus: product.stockStatus
  };
};

/**
 * Generate overall report
 * @param {Array} sales - All sales
 * @param {Array} products - All products
 * @param {string} userId - User ID (null for admin, specific for worker)
 * @returns {Object} Overall report
 */
export const generateOverallReport = (sales, products, userId = null) => {
  const filteredSales = userId 
    ? sales.filter(sale => sale.processedBy === userId)
    : sales;

  const allTimeSales = filteredSales.length;
  const allTimeRevenue = filteredSales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  
  const totalProducts = products.length;
  const activeProducts = products.filter(p => p.stockStatus === 'in_stock').length;
  const soldOutProducts = products.filter(p => p.stockStatus === 'sold_out').length;
  const lowStockProducts = products.filter(p => p.stockStatus === 'low_stock').length;
  
  const inventoryValue = products.reduce((sum, p) => sum + p.totalValue, 0);

  // Top products all-time
  const productMap = new Map();
  filteredSales.forEach(sale => {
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

  const topProducts = Array.from(productMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 10); // Top 10

  // Sales trend (monthly)
  const monthlyMap = new Map();
  filteredSales.forEach(sale => {
    const date = new Date(sale.timestamp);
    const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    
    if (monthlyMap.has(monthKey)) {
      const existing = monthlyMap.get(monthKey);
      existing.sales += 1;
      existing.revenue += sale.totalAmount;
    } else {
      monthlyMap.set(monthKey, {
        month: monthKey,
        sales: 1,
        revenue: sale.totalAmount
      });
    }
  });

  const salesTrend = Array.from(monthlyMap.values())
    .sort((a, b) => a.month.localeCompare(b.month));

  return {
    allTimeSales,
    allTimeRevenue,
    totalProducts,
    activeProducts,
    soldOutProducts,
    lowStockProducts,
    topProducts,
    inventoryValue,
    salesTrend
  };
};

/**
 * Generate dashboard stats
 * @param {Array} products - All products
 * @param {Array} todaySales - Today's sales
 * @returns {Object} Dashboard stats
 */
export const generateDashboardStats = (products, todaySales) => {
  const totalProducts = products.length;
  const totalSales = todaySales.length;
  const lowStockCount = products.filter(p => p.stockStatus === 'low_stock').length;
  const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.totalAmount, 0);
  
  const lowStockProducts = products
    .filter(p => p.stockStatus === 'low_stock')
    .map(p => ({
      id: p.id,
      name: p.name,
      currentQuantity: p.currentQuantity,
      lowStockThreshold: p.lowStockThreshold
    }))
    .sort((a, b) => a.currentQuantity - b.currentQuantity);

  return {
    totalProducts,
    totalSales,
    lowStockCount,
    todayRevenue,
    lowStockProducts
  };
};

/**
 * Get date range for month
 * @param {number} month - Month (1-12)
 * @param {number} year - Year
 * @returns {Object} { startDate, endDate }
 */
export const getMonthDateRange = (month, year) => {
  const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const endDate = `${year}-${String(month).padStart(2, '0')}-${String(lastDay).padStart(2, '0')}`;
  
  return { startDate, endDate };
};

export default {
  DailyReportSchema,
  MonthlyReportSchema,
  ProductReportSchema,
  OverallReportSchema,
  DashboardStatsSchema,
  ProductBreakdownSchema,
  generateDailyReport,
  generateMonthlyReport,
  generateProductReport,
  generateOverallReport,
  generateDashboardStats,
  getMonthDateRange
};
