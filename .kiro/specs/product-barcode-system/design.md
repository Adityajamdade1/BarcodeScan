# Design Document

## Overview

The Product Barcode System is a full-stack web application built with React (frontend) and Node.js/Express (backend), using Firebase for authentication and Firestore for data storage. The system implements a role-based access control (RBAC) architecture with two distinct user roles: Admin and Worker. The application provides real-time inventory management, barcode generation and scanning, sales transaction processing, and comprehensive reporting capabilities.

## Architecture

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client (React SPA)                       │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Admin      │  │   Worker     │  │   Common     │      │
│  │  Dashboard   │  │  Dashboard   │  │  Components  │      │
│  └──────────────┘  └──────────────┘  └──────────────┘      │
│         │                  │                  │              │
│         └──────────────────┴──────────────────┘              │
│                            │                                 │
│                   ┌────────▼────────┐                        │
│                   │  Auth Context   │                        │
│                   │  API Services   │                        │
│                   └────────┬────────┘                        │
└────────────────────────────┼──────────────────────────────────┘
                             │ HTTPS/REST API
┌────────────────────────────▼──────────────────────────────────┐
│                   Server (Node.js/Express)                     │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐        │
│  │     Auth     │  │     Role     │  │  Permission  │        │
│  │  Middleware  │  │  Middleware  │  │  Middleware  │        │
│  └──────────────┘  └──────────────┘  └──────────────┘        │
│         │                  │                  │               │
│         └──────────────────┴──────────────────┘               │
│                            │                                  │
│  ┌─────────────────────────▼────────────────────────┐        │
│  │              Controllers Layer                    │        │
│  │  Auth │ Products │ Sales │ Reports │ Users        │        │
│  └─────────────────────────┬────────────────────────┘        │
│                            │                                  │
│  ┌─────────────────────────▼────────────────────────┐        │
│  │              Services Layer                       │        │
│  │  Barcode │ PDF │ Firebase │ Email                 │        │
│  └─────────────────────────┬────────────────────────┘        │
└────────────────────────────┼──────────────────────────────────┘
                             │
┌────────────────────────────▼──────────────────────────────────┐
│                    Firebase Services                           │
│  ┌──────────────────┐         ┌──────────────────┐            │
│  │   Authentication │         │    Firestore     │            │
│  │   (User Auth)    │         │   (Database)     │            │
│  └──────────────────┘         └──────────────────┘            │
└───────────────────────────────────────────────────────────────┘
```

### Technology Stack

**Frontend:**
- React 18.x (UI framework)
- React Router v6 (routing)
- Context API (state management)
- Internal CSS (styling)
- html5-qrcode (barcode scanning)
- react-barcode (barcode generation)

**Backend:**
- Node.js 18.x
- Express.js (web framework)
- Firebase Admin SDK (authentication & database)
- bwip-js (barcode generation)
- pdfkit (PDF generation)

**Database & Authentication:**
- Firebase Authentication (user management)
- Cloud Firestore (NoSQL database)

## Components and Interfaces

### Frontend Components

#### 1. Authentication Components

**Login.jsx**
- Purpose: User login interface
- Props: None
- State: email, password, error, loading
- Methods: handleLogin(), validateForm()
- Routes: POST /api/auth/login

**Register.jsx**
- Purpose: Admin registration interface (first-time setup)
- Props: None
- State: email, password, confirmPassword, name, error, loading
- Methods: handleRegister(), validateForm()
- Routes: POST /api/auth/register

**ProtectedRoute.jsx**
- Purpose: Route guard component for role-based access
- Props: children, allowedRoles
- Methods: checkPermission(), redirectUnauthorized()

#### 2. Dashboard Components

**AdminDashboard.jsx**
- Purpose: Admin landing page with full system overview
- State: stats (totalProducts, totalSales, lowStockCount, todayRevenue), lowStockProducts
- Methods: fetchDashboardData(), navigateToSection()
- Routes: GET /api/reports/dashboard

**WorkerDashboard.jsx**
- Purpose: Worker landing page with limited view
- State: todaySales, recentTransactions
- Methods: fetchWorkerStats(), startNewSale()
- Routes: GET /api/sales/my-daily

#### 3. Product Components

**AddProduct.jsx** (Admin Only)
- Purpose: Form to add new products
- State: productData (name, category, quantity, pricePerUnit), errors, loading
- Methods: handleSubmit(), calculateTotalPrice(), generateBarcode()
- Routes: POST /api/products

**EditProduct.jsx** (Admin Only)
- Purpose: Form to edit existing products
- Props: productId
- State: productData, originalData, errors, loading
- Methods: handleUpdate(), fetchProduct()
- Routes: GET /api/products/:id, PUT /api/products/:id

**ProductList.jsx**
- Purpose: Display all products with filtering and search
- State: products, filters (category, stockStatus), searchTerm, sortBy
- Methods: fetchProducts(), filterProducts(), handleSearch()
- Routes: GET /api/products
- Access: Admin (full), Worker (read-only)

**ProductDetail.jsx**
- Purpose: Detailed view of a single product
- Props: productId
- State: product, salesHistory, loading
- Methods: fetchProductDetails()
- Routes: GET /api/products/:id

#### 4. User Management Components

**UserManagement.jsx** (Admin Only)
- Purpose: List and manage all users
- State: users, filters, selectedUser
- Methods: fetchUsers(), deactivateUser(), deleteUser()
- Routes: GET /api/users, DELETE /api/users/:id

**AddWorker.jsx** (Admin Only)
- Purpose: Form to create new worker accounts
- State: workerData (name, email, password), errors
- Methods: handleSubmit(), validateEmail()
- Routes: POST /api/users/worker

#### 5. Barcode Components

**BarcodeScanner.jsx**
- Purpose: Scan barcodes using device camera
- State: scanning, scannedCode, product
- Methods: startScanner(), stopScanner(), handleScan()
- Routes: GET /api/products/barcode/:code

**BarcodeGenerator.jsx** (Admin Only)
- Purpose: Generate and display product barcodes
- Props: productId, barcodeValue
- Methods: generateBarcode(), downloadBarcode()

#### 6. Sales Components

**SaleForm.jsx**
- Purpose: Process new sales transactions
- State: cart (items array), customer, total, scanning
- Methods: addToCart(), removeFromCart(), calculateTotal(), completeSale()
- Routes: POST /api/sales

**SalesList.jsx**
- Purpose: View sales history
- State: sales, filters (dateRange, user), pagination
- Methods: fetchSales(), filterByDate()
- Routes: GET /api/sales (Admin: all, Worker: own)

**Invoice.jsx**
- Purpose: Display and print customer invoice
- Props: saleId
- State: saleData, products
- Methods: fetchInvoice(), printInvoice()
- Routes: GET /api/sales/:id

#### 7. Report Components

**DailyReport.jsx**
- Purpose: Display daily sales summary
- State: reportData (totalSales, revenue, productBreakdown), date
- Methods: fetchDailyReport(), exportPDF()
- Routes: GET /api/reports/daily
- Access: Admin (all sales), Worker (own sales)

**ProductReport.jsx** (Admin Only)
- Purpose: Product-specific sales analysis
- Props: productId
- State: reportData (salesHistory, totalRevenue, remainingStock)
- Methods: fetchProductReport(), exportPDF()
- Routes: GET /api/reports/product/:id

**MonthlyReport.jsx** (Admin Only)
- Purpose: Monthly sales analysis with best sellers
- State: reportData (monthlySales, bestSellers, revenue), month, year
- Methods: fetchMonthlyReport(), exportPDF()
- Routes: GET /api/reports/monthly

**OverallReport.jsx** (Admin Only)
- Purpose: Complete historical analysis
- State: reportData (allTimeSales, inventoryStatus, trends)
- Methods: fetchOverallReport(), exportPDF()
- Routes: GET /api/reports/overall

**PDFGenerator.jsx** (Admin Only)
- Purpose: Generate PDF reports
- Props: reportType, reportData
- Methods: generatePDF(), downloadPDF()

#### 8. Common Components

**Navbar.jsx**
- Purpose: Top navigation bar
- Props: user, role
- Methods: handleLogout(), navigateHome()

**Sidebar.jsx**
- Purpose: Side navigation menu (role-based)
- Props: role
- Methods: renderMenuItems(), checkPermission()

**Loader.jsx**
- Purpose: Loading spinner component
- Props: size, message

**Alert.jsx**
- Purpose: Toast notifications
- Props: type, message, duration
- Methods: show(), hide()

**AccessDenied.jsx**
- Purpose: 403 error page
- Props: requiredRole

### Backend Components

#### 1. Controllers

**auth.controller.js**
- Methods:
  - register(req, res): Create new user account
  - login(req, res): Authenticate user and return token
  - logout(req, res): Invalidate session
  - getCurrentUser(req, res): Get authenticated user details

**user.controller.js**
- Methods:
  - getAllUsers(req, res): List all users (Admin only)
  - createWorker(req, res): Create worker account (Admin only)
  - updateUser(req, res): Update user details
  - deleteUser(req, res): Delete user account (Admin only)
  - getUserById(req, res): Get specific user details

**product.controller.js**
- Methods:
  - createProduct(req, res): Add new product (Admin only)
  - getAllProducts(req, res): List all products
  - getProductById(req, res): Get product details
  - updateProduct(req, res): Update product (Admin only)
  - deleteProduct(req, res): Delete product (Admin only)
  - getProductByBarcode(req, res): Find product by barcode
  - updateStock(req, res): Update product quantity

**sales.controller.js**
- Methods:
  - createSale(req, res): Process new sale
  - getAllSales(req, res): Get sales history (role-filtered)
  - getSaleById(req, res): Get sale details
  - getMySales(req, res): Get worker's own sales
  - getDailySales(req, res): Get today's sales

**barcode.controller.js**
- Methods:
  - generateBarcode(req, res): Generate barcode for product
  - validateBarcode(req, res): Check barcode uniqueness

**report.controller.js**
- Methods:
  - getDailyReport(req, res): Generate daily report
  - getMonthlyReport(req, res): Generate monthly report (Admin only)
  - getProductReport(req, res): Generate product report (Admin only)
  - getOverallReport(req, res): Generate overall report (Admin only)
  - getDashboardStats(req, res): Get dashboard statistics
  - generatePDF(req, res): Create PDF report (Admin only)

#### 2. Middleware

**auth.middleware.js**
- Methods:
  - verifyToken(req, res, next): Validate JWT token
  - attachUser(req, res, next): Add user to request object

**role.middleware.js**
- Methods:
  - requireAdmin(req, res, next): Ensure user is Admin
  - requireAuth(req, res, next): Ensure user is authenticated
  - checkRole(allowedRoles): Check if user has required role

**permission.middleware.js**
- Methods:
  - canManageProducts(req, res, next): Check product management permission
  - canViewAllReports(req, res, next): Check full report access
  - canManageUsers(req, res, next): Check user management permission

**error.middleware.js**
- Methods:
  - errorHandler(err, req, res, next): Global error handler
  - notFound(req, res, next): 404 handler

#### 3. Services

**barcode.service.js**
- Methods:
  - generateUniqueBarcode(): Create unique barcode string
  - createBarcodeImage(code): Generate barcode image
  - validateBarcodeFormat(code): Validate barcode format

**pdf.service.js**
- Methods:
  - generateDailyReportPDF(data): Create daily report PDF
  - generateMonthlyReportPDF(data): Create monthly report PDF
  - generateProductReportPDF(data): Create product report PDF
  - generateOverallReportPDF(data): Create overall report PDF

**firebase.service.js**
- Methods:
  - initializeFirebase(): Setup Firebase connection
  - getFirestore(): Get Firestore instance
  - getAuth(): Get Auth instance

**email.service.js**
- Methods:
  - sendWelcomeEmail(user): Send welcome email to new users
  - sendLowStockAlert(product): Send low stock notification

## Data Models

### User Model
```javascript
{
  uid: string,              // Firebase UID
  email: string,            // User email (unique)
  name: string,             // Full name
  role: string,             // 'admin' | 'worker'
  createdAt: timestamp,     // Account creation date
  createdBy: string,        // UID of admin who created (for workers)
  isActive: boolean,        // Account status
  lastLogin: timestamp      // Last login timestamp
}
```

### Product Model
```javascript
{
  id: string,               // Auto-generated ID
  name: string,             // Product name
  category: string,         // Product category
  barcode: string,          // Unique barcode (unique)
  initialQuantity: number,  // Starting quantity
  currentQuantity: number,  // Current stock level
  pricePerUnit: number,     // Price per unit (₹)
  totalValue: number,       // currentQuantity × pricePerUnit
  stockStatus: string,      // 'in_stock' | 'low_stock' | 'sold_out'
  lowStockThreshold: number,// 10% of initialQuantity
  createdAt: timestamp,     // Creation date
  createdBy: string,        // UID of admin who created
  updatedAt: timestamp      // Last update date
}
```

### Sale Model
```javascript
{
  id: string,               // Auto-generated ID
  saleNumber: string,       // Human-readable sale number
  items: [                  // Array of sold items
    {
      productId: string,
      productName: string,
      barcode: string,
      quantity: number,
      pricePerUnit: number,
      subtotal: number      // quantity × pricePerUnit
    }
  ],
  totalAmount: number,      // Sum of all subtotals
  processedBy: string,      // UID of user who processed
  processedByName: string,  // Name of user who processed
  customerName: string,     // Optional customer name
  timestamp: timestamp,     // Sale date and time
  date: string,             // Date in YYYY-MM-DD format
  invoiceGenerated: boolean // Invoice generation status
}
```

### Report Model (Computed)
```javascript
// Daily Report
{
  date: string,             // YYYY-MM-DD
  totalSales: number,       // Number of transactions
  totalRevenue: number,     // Total amount (₹)
  productsSold: number,     // Total units sold
  productBreakdown: [       // Sales by product
    {
      productId: string,
      productName: string,
      quantitySold: number,
      revenue: number
    }
  ],
  processedBy: string       // UID (for worker reports)
}

// Monthly Report
{
  month: number,            // 1-12
  year: number,
  totalSales: number,
  totalRevenue: number,
  bestSellers: [            // Top products
    {
      productId: string,
      productName: string,
      quantitySold: number,
      revenue: number
    }
  ],
  dailyBreakdown: []        // Sales per day
}

// Product Report
{
  productId: string,
  productName: string,
  salesHistory: [           // All sales of this product
    {
      saleId: string,
      date: timestamp,
      quantity: number,
      amount: number
    }
  ],
  totalQuantitySold: number,
  totalRevenue: number,
  currentStock: number,
  stockValue: number
}

// Overall Report
{
  allTimeSales: number,
  allTimeRevenue: number,
  totalProducts: number,
  activeProducts: number,
  soldOutProducts: number,
  lowStockProducts: number,
  topProducts: [],          // Best sellers all-time
  inventoryValue: number,   // Total value of all stock
  salesTrend: []            // Monthly trend data
}
```

## Error Handling

### Frontend Error Handling

**Error Types:**
1. Authentication Errors (401)
2. Authorization Errors (403)
3. Validation Errors (400)
4. Not Found Errors (404)
5. Server Errors (500)
6. Network Errors

**Error Handling Strategy:**
- Use try-catch blocks in all async operations
- Display user-friendly error messages via Alert component
- Log errors to console for debugging
- Redirect to login on authentication failures
- Show AccessDenied component for authorization failures
- Implement retry logic for network failures

**Example Error Handler:**
```javascript
const handleApiError = (error) => {
  if (error.response) {
    switch (error.response.status) {
      case 401:
        // Redirect to login
        logout();
        navigate('/login');
        break;
      case 403:
        // Show access denied
        showAlert('error', 'Access denied');
        break;
      case 404:
        showAlert('error', 'Resource not found');
        break;
      default:
        showAlert('error', error.response.data.message);
    }
  } else if (error.request) {
    showAlert('error', 'Network error. Please check your connection.');
  } else {
    showAlert('error', 'An unexpected error occurred');
  }
};
```

### Backend Error Handling

**Error Classes:**
1. ValidationError - Invalid input data
2. AuthenticationError - Invalid credentials
3. AuthorizationError - Insufficient permissions
4. NotFoundError - Resource not found
5. ConflictError - Duplicate resource
6. DatabaseError - Database operation failed

**Global Error Handler:**
```javascript
const errorHandler = (err, req, res, next) => {
  console.error(err.stack);
  
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal Server Error';
  
  res.status(statusCode).json({
    success: false,
    error: {
      message,
      ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
    }
  });
};
```

**Validation:**
- Validate all input data before processing
- Use express-validator for request validation
- Return detailed validation errors to client
- Sanitize user input to prevent injection attacks

## Testing Strategy

### Frontend Testing

**Unit Tests:**
- Test individual components in isolation
- Test utility functions and helpers
- Test custom hooks
- Use React Testing Library
- Mock API calls and Firebase services

**Integration Tests:**
- Test component interactions
- Test form submissions
- Test navigation flows
- Test context providers

**E2E Tests:**
- Test complete user workflows
- Test role-based access control
- Test sales transaction flow
- Test report generation
- Use Cypress or Playwright

**Test Coverage Goals:**
- Components: 80%
- Utilities: 90%
- Services: 85%

### Backend Testing

**Unit Tests:**
- Test controllers with mocked services
- Test middleware functions
- Test utility functions
- Test data validation
- Use Jest

**Integration Tests:**
- Test API endpoints
- Test database operations
- Test authentication flow
- Test authorization checks
- Use Supertest

**Test Scenarios:**
1. User authentication and authorization
2. Product CRUD operations with role checks
3. Sales transaction processing and inventory updates
4. Barcode generation and scanning
5. Report generation with role-based filtering
6. Low stock alert triggering
7. PDF generation
8. Error handling and validation

**Test Coverage Goals:**
- Controllers: 85%
- Services: 90%
- Middleware: 95%
- Routes: 80%

### Testing Best Practices

1. Write tests before or alongside implementation
2. Use descriptive test names
3. Test both success and failure scenarios
4. Mock external dependencies (Firebase, etc.)
5. Test role-based access control thoroughly
6. Test edge cases (zero quantity, negative numbers, etc.)
7. Test concurrent operations (multiple sales)
8. Use test fixtures for consistent data
9. Run tests in CI/CD pipeline
10. Maintain test documentation

## Security Considerations

1. **Authentication:**
   - Use Firebase Authentication for secure user management
   - Implement JWT tokens with expiration
   - Hash passwords (handled by Firebase)
   - Implement session timeout

2. **Authorization:**
   - Verify user roles on every protected endpoint
   - Implement middleware for role checking
   - Never trust client-side role information
   - Use Firebase security rules for Firestore

3. **Data Validation:**
   - Validate all input on server-side
   - Sanitize user input
   - Prevent SQL/NoSQL injection
   - Validate file uploads (for future features)

4. **API Security:**
   - Use HTTPS in production
   - Implement rate limiting
   - Use CORS properly
   - Validate request origins

5. **Data Privacy:**
   - Don't expose sensitive user data
   - Log security events
   - Implement audit trails for critical operations
   - Follow GDPR principles if applicable

## Performance Considerations

1. **Frontend:**
   - Lazy load components
   - Implement pagination for large lists
   - Cache API responses where appropriate
   - Optimize barcode scanning performance
   - Use React.memo for expensive components

2. **Backend:**
   - Index Firestore collections properly
   - Implement query pagination
   - Cache frequently accessed data
   - Optimize PDF generation
   - Use connection pooling

3. **Database:**
   - Create indexes on frequently queried fields (barcode, date, userId)
   - Denormalize data where appropriate
   - Implement batch operations for bulk updates
   - Monitor query performance

## Deployment Architecture

**Frontend Deployment:**
- Build optimized production bundle
- Deploy to Firebase Hosting or Vercel
- Configure environment variables
- Enable CDN for static assets

**Backend Deployment:**
- Deploy to Firebase Cloud Functions or Heroku
- Configure environment variables
- Set up monitoring and logging
- Implement health check endpoint

**Database:**
- Use Firebase Firestore in production mode
- Configure backup strategy
- Set up security rules
- Monitor usage and costs
