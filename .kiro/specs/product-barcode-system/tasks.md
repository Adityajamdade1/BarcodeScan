# Implementation Plan

- [ ] 1. Initialize project structure and dependencies



  - Create root directory with client and server folders
  - Initialize React app in client folder with create-react-app
  - Initialize Node.js project in server folder with Express
  - Install frontend dependencies: react-router-dom, html5-qrcode, react-barcode
  - Install backend dependencies: express, firebase-admin, bwip-js, pdfkit, express-validator, cors
  - Create folder structure for components, services, contexts, and middleware as per design
  - _Requirements: All requirements depend on proper project setup_










- [x] 2. Set up Firebase configuration and authentication


  - [ ] 2.1 Configure Firebase project and obtain credentials
    - Create Firebase project in Firebase Console
    - Enable Firebase Authentication with email/password provider


    - Create Firestore database in production mode













    - Generate and download Firebase Admin SDK credentials
    - Create Firebase web app configuration















    - _Requirements: 1.1, 1.2_







  - [x] 2.2 Implement Firebase service modules







    - Create client/src/services/firebase.js with Firebase initialization
    - Create server/config/firebase.config.js with Admin SDK initialization
    - Create server/services/firebase.service.js with Firestore helper methods
    - _Requirements: 1.1, 1.2_
  - [ ] 2.3 Create authentication middleware
    - Implement server/middleware/auth.middleware.js with verifyToken and attachUser functions
    - Create token verification logic using Firebase Admin SDK
    - Add error handling for invalid or expired tokens
    - _Requirements: 1.1, 1.3, 1.4_

- [ ] 3. Implement user authentication system
  - [ ] 3.1 Create authentication context and hooks
    - Implement client/src/contexts/AuthContext.js with login, logout, and user state
    - Create client/src/hooks/useAuth.js hook for accessing auth context
    - Create client/src/hooks/useRole.js hook for role-based logic
    - _Requirements: 1.1, 1.2, 1.5_
  - [ ] 3.2 Build login and registration components
    - Create client/src/components/Auth/Login.jsx with form validation
    - Create client/src/components/Auth/Register.jsx for admin registration
    - Implement client/src/components/Auth/ProtectedRoute.jsx for route guarding
    - Add internal CSS styling in Auth.css
    - _Requirements: 1.1, 1.5_
  - [ ] 3.3 Implement authentication API endpoints
    - Create server/controllers/auth.controller.js with register, login, logout, getCurrentUser methods
    - Create server/routes/auth.routes.js with POST /register, POST /login, POST /logout, GET /me
    - Implement auth.service.js in client for API calls
    - _Requirements: 1.1, 1.2, 1.5_

- [ ] 4. Implement role-based access control system
  - [ ] 4.1 Create role configuration and middleware
    - Create server/config/roles.config.js defining Admin and Worker permissions
    - Create server/config/permissions.config.js with permission mappings
    - Implement server/middleware/role.middleware.js with requireAdmin, requireAuth, checkRole functions
    - Implement server/middleware/permission.middleware.js with canManageProducts, canViewAllReports, canManageUsers
    - _Requirements: 1.3, 1.4, 2.6, 8.4, 9.4, 10.4, 11.4, 12.5_
  - [ ] 4.2 Create permission utilities for frontend
    - Implement client/src/utils/permissions.js with role-based permission checks
    - Create client/src/hooks/usePermission.js hook for component-level permission checks
    - _Requirements: 1.3, 1.4_
  - [ ] 4.3 Build AccessDenied component
    - Create client/src/components/Common/AccessDenied.jsx for 403 errors
    - Add internal CSS styling in Common.css
    - _Requirements: 1.4_

- [ ] 5. Create data models and Firestore collections




  - [x] 5.1 Define User model and collection



    - Create server/models/User.model.js with User schema (uid, email, name, role, createdAt, isActive)
    - Implement user validation functions
    - Create Firestore collection 'users' with proper indexes
    - _Requirements: 1.2, 12.2_
  - [x] 5.2 Define Product model and collection



    - Create server/models/Product.model.js with Product schema (id, name, category, barcode, quantities, prices, stockStatus)
    - Implement product validation functions
    - Create Firestore collection 'products' with indexes on barcode and stockStatus
    - _Requirements: 2.1, 2.2, 2.3, 3.4_
  - [x] 5.3 Define Sale model and collection




    - Create server/models/Sale.model.js with Sale schema (id, saleNumber, items, totalAmount, processedBy, timestamp)
    - Implement sale validation functions
    - Create Firestore collection 'sales' with indexes on date and processedBy
    - _Requirements: 5.4, 5.5, 5.7_
  - [x] 5.4 Define Report model structure




    - Create server/models/Report.model.js with report data structures (daily, monthly, product, overall)
    - Implement report aggregation helper functions
    - _Requirements: 7.4, 8.2, 9.2, 10.2_

- [ ] 6. Implement product management features





  - [x] 6.1 Create product API endpoints




    - Implement server/controllers/product.controller.js with createProduct, getAllProducts, getProductById, updateProduct, deleteProduct, getProductByBarcode
    - Create server/routes/product.routes.js with proper role middleware
    - Apply Admin-only middleware to create, update, delete endpoints
    - _Requirements: 2.1, 2.2, 2.4, 2.5, 3.1, 3.2_
  - [x] 6.2 Build AddProduct component






    - Create client/src/components/Products/AddProduct.jsx with form for name, category, quantity, price
    - Implement calculateTotalPrice function
    - Add form validation and error handling
    - Add internal CSS styling in Products.css
    - Integrate with POST /api/products endpoint
    - _Requirements: 2.1, 2.2_
  - [x] 6.3 Build EditProduct component




    - Create client/src/components/Products/EditProduct.jsx with pre-filled form
    - Implement update logic with validation
    - Add internal CSS styling in Products.css
    - Integrate with PUT /api/products/:id endpoint
    - _Requirements: 2.4_


  - [x] 6.4 Build ProductList component


    - Create client/src/components/Products/ProductList.jsx with filtering and search
    - Implement role-based rendering (Admin: edit/delete buttons, Worker: read-only)
    - Add stock status indicators (In Stock, Low Stock, Sold Out)
    - Add internal CSS styling in Products.css


    - Integrate with GET /api/products endpoint
    - _Requirements: 2.5, 2.6, 3.1, 3.2, 3.3, 3.4_
  - [x] 6.5 Build ProductDetail component


    - Create client/src/components/Products/ProductDetail.jsx with detailed product view

    - Display all product information including barcode
    - Add internal CSS styling in Products.css
    - Integrate with GET /api/products/:id endpoint









    - _Requirements: 3.2_
  - [x] 6.6 Create product service module




    - Implement client/src/services/product.service.js with all product API calls
    - Add error handling and response formatting



    - _Requirements: 2.1, 2.2, 2.4, 2.5, 3.1, 3.2_

- [ ] 7. Implement barcode generation and scanning
  - [x] 7.1 Create barcode service











    - Implement server/services/barcode.service.js with generateUniqueBarcode, createBarcodeImage, validateBarcodeFormat
    - Use bwip-js library for barcode image generation
    - Ensure barcode uniqueness by checking Firestore
    - _Requirements: 4.1, 4.4_
  - [ ] 7.2 Create barcode API endpoints
    - Implement server/controllers/barcode.controller.js with generateBarcode and validateBarcode

    - Create server/routes/barcode.routes.js
    - _Requirements: 4.1, 4.2_
  - [ ] 7.3 Build BarcodeGenerator component
    - Create client/src/components/Barcode/BarcodeGenerator.jsx using react-barcode
    - Implement downloadBarcode function

    - Add Admin-only access control
    - Add internal CSS styling in Barcode.css
    - _Requirements: 4.1, 4.2_
  - [ ] 7.4 Build BarcodeScanner component
    - Create client/src/components/Barcode/BarcodeScanner.jsx using html5-qrcode
    - Implement startScanner, stopScanner, handleScan functions

    - Add camera permission handling
    - Add internal CSS styling in Barcode.css
    - Integrate with GET /api/products/barcode/:code endpoint
    - _Requirements: 4.3, 4.4, 4.5_

- [ ] 8. Implement sales transaction processing
  - [ ] 8.1 Create sales API endpoints
    - Implement server/controllers/sales.controller.js with createSale, getAllSales, getSaleById, getMySales, getDailySales
    - Create server/routes/sales.routes.js with role-based filtering
    - Implement inventory update logic in createSale (reduce product quantity)
    - Add validation to prevent overselling (quantity check)
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.6, 5.7_
  - [ ] 8.2 Build SaleForm component
    - Create client/src/components/Sales/SaleForm.jsx with cart functionality
    - Implement addToCart, removeFromCart, calculateTotal functions
    - Integrate barcode scanning for adding products
    - Add quantity validation against available stock
    - Add internal CSS styling in Sales.css
    - Integrate with POST /api/sales endpoint
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5_
  - [ ] 8.3 Build Invoice component
    - Create client/src/components/Sales/Invoice.jsx for displaying sale details
    - Implement printInvoice function
    - Add internal CSS styling in Sales.css
    - Integrate with GET /api/sales/:id endpoint
    - _Requirements: 5.5_
  - [ ] 8.4 Build SalesList component
    - Create client/src/components/Sales/SalesList.jsx with role-based filtering
    - Implement date range filtering
    - Add pagination for large datasets
    - Add internal CSS styling in Sales.css
    - Integrate with GET /api/sales endpoint (Admin: all, Worker: own)
    - _Requirements: 5.7_
  - [ ] 8.5 Create sales service module
    - Implement client/src/services/sales.service.js with all sales API calls
    - Add error handling and response formatting
    - _Requirements: 5.1, 5.2, 5.3, 5.4, 5.5, 5.7_

- [ ] 9. Implement inventory update and alert system
  - [ ] 9.1 Create inventory update logic
    - Implement updateStock function in product.controller.js
    - Add real-time quantity update on sale completion
    - Calculate and update remaining stock value
    - Update stock status based on quantity thresholds
    - _Requirements: 6.1, 6.3, 6.4_
  - [ ] 9.2 Implement low stock alert system
    - Add low stock detection logic (quantity < 10% of initial)
    - Create alert display in ProductList component
    - Add low stock indicator in AdminDashboard
    - Implement email notification service (optional)
    - _Requirements: 6.2, 13.4_
  - [ ] 9.3 Create inventory context
    - Implement client/src/contexts/InventoryContext.js for real-time inventory state
    - Add methods for updating inventory across components
    - _Requirements: 6.1, 6.2_

- [ ] 10. Implement reporting system
  - [ ] 10.1 Create report API endpoints
    - Implement server/controllers/report.controller.js with getDailyReport, getMonthlyReport, getProductReport, getOverallReport, getDashboardStats
    - Create server/routes/report.routes.js with role-based access control
    - Implement data aggregation logic for each report type
    - _Requirements: 7.4, 8.2, 8.3, 9.2, 9.3, 10.2, 10.3, 13.2, 13.3_
  - [ ] 10.2 Build DailyReport component
    - Create client/src/components/Reports/DailyReport.jsx
    - Implement role-based filtering (Admin: all sales, Worker: own sales)
    - Display total sales, revenue, and product breakdown
    - Add internal CSS styling in Reports.css
    - Integrate with GET /api/reports/daily endpoint
    - _Requirements: 7.1, 7.2, 7.3, 7.4_
  - [ ] 10.3 Build ProductReport component
    - Create client/src/components/Reports/ProductReport.jsx (Admin only)
    - Display sales history, total revenue, and remaining stock for selected product
    - Add internal CSS styling in Reports.css
    - Integrate with GET /api/reports/product/:id endpoint
    - _Requirements: 8.1, 8.2, 8.3, 8.4_
  - [ ] 10.4 Build MonthlyReport component
    - Create client/src/components/Reports/MonthlyReport.jsx (Admin only)
    - Display monthly sales, revenue, and best-selling products
    - Add month/year selector
    - Add internal CSS styling in Reports.css
    - Integrate with GET /api/reports/monthly endpoint
    - _Requirements: 9.1, 9.2, 9.3, 9.4_
  - [ ] 10.5 Build OverallReport component
    - Create client/src/components/Reports/OverallReport.jsx (Admin only)
    - Display all-time sales, inventory status, and trends
    - Add internal CSS styling in Reports.css
    - Integrate with GET /api/reports/overall endpoint
    - _Requirements: 10.1, 10.2, 10.3, 10.4_
  - [ ] 10.6 Create report service module
    - Implement client/src/services/report.service.js with all report API calls
    - Add error handling and response formatting
    - _Requirements: 7.1, 8.1, 9.1, 10.1_

- [ ] 11. Implement PDF report generation
  - [ ] 11.1 Create PDF generation service
    - Implement server/services/pdf.service.js using pdfkit
    - Create generateDailyReportPDF, generateMonthlyReportPDF, generateProductReportPDF, generateOverallReportPDF functions
    - Format PDFs with tables, charts, and summary statistics
    - _Requirements: 11.1, 11.2, 11.3_
  - [ ] 11.2 Add PDF generation endpoint
    - Add generatePDF method to report.controller.js
    - Create POST /api/reports/pdf endpoint with Admin-only access
    - Return PDF as downloadable file
    - _Requirements: 11.1, 11.2, 11.3, 11.4_
  - [ ] 11.3 Build PDFGenerator component
    - Create client/src/components/Reports/PDFGenerator.jsx (Admin only)
    - Implement downloadPDF function
    - Add loading state during PDF generation
    - Add internal CSS styling in Reports.css
    - Integrate with POST /api/reports/pdf endpoint
    - _Requirements: 11.1, 11.2, 11.3, 11.4_

- [ ] 12. Implement user management system
  - [ ] 12.1 Create user management API endpoints
    - Implement server/controllers/user.controller.js with getAllUsers, createWorker, updateUser, deleteUser, getUserById
    - Create server/routes/user.routes.js with Admin-only middleware
    - _Requirements: 12.1, 12.2, 12.3, 12.4, 12.5_
  - [ ] 12.2 Build UserManagement component
    - Create client/src/components/Users/UserManagement.jsx (Admin only)
    - Display list of all users with roles and status
    - Implement deactivateUser and deleteUser functions
    - Add internal CSS styling in Users.css
    - Integrate with GET /api/users and DELETE /api/users/:id endpoints
    - _Requirements: 12.1, 12.3, 12.4, 12.5_
  - [ ] 12.3 Build AddWorker component
    - Create client/src/components/Users/AddWorker.jsx (Admin only)
    - Implement form with name, email, password fields
    - Add email validation
    - Add internal CSS styling in Users.css
    - Integrate with POST /api/users/worker endpoint
    - _Requirements: 12.2, 12.5_

- [ ] 13. Build dashboard components
  - [ ] 13.1 Build AdminDashboard component
    - Create client/src/components/Dashboard/AdminDashboard.jsx
    - Display summary statistics (total products, total sales, low stock count, today's revenue)
    - Show low stock products list
    - Add navigation links to all features
    - Add internal CSS styling in Dashboard.css
    - Integrate with GET /api/reports/dashboard endpoint
    - _Requirements: 13.1, 13.3, 13.4_
  - [ ] 13.2 Build WorkerDashboard component
    - Create client/src/components/Dashboard/WorkerDashboard.jsx
    - Display worker's today's sales and recent transactions
    - Add navigation links to allowed features (products view, sales, daily report)
    - Add internal CSS styling in Dashboard.css
    - Integrate with GET /api/sales/my-daily endpoint
    - _Requirements: 13.2, 13.3_

- [ ] 14. Create common UI components
  - [ ] 14.1 Build Navbar component
    - Create client/src/components/Common/Navbar.jsx
    - Display user name and role
    - Implement logout functionality
    - Add internal CSS styling in Common.css
    - _Requirements: 1.5_
  - [ ] 14.2 Build Sidebar component
    - Create client/src/components/Common/Sidebar.jsx
    - Implement role-based menu rendering
    - Add navigation links based on permissions
    - Add internal CSS styling in Common.css
    - _Requirements: 1.3, 1.4_
  - [ ] 14.3 Build utility components
    - Create client/src/components/Common/Loader.jsx for loading states
    - Create client/src/components/Common/Alert.jsx for toast notifications
    - Add internal CSS styling in Common.css
    - _Requirements: All requirements benefit from proper UI feedback_

- [ ] 15. Implement routing and navigation
  - [ ] 15.1 Set up React Router
    - Configure React Router in client/src/App.js
    - Define routes for all components
    - Implement ProtectedRoute wrapper for authenticated routes
    - Add role-based route guards
    - _Requirements: 1.3, 1.4_
  - [ ] 15.2 Create route configuration
    - Define public routes (login, register)
    - Define Admin-only routes (add/edit products, all reports, user management)
    - Define shared routes (product list, sales, daily report)
    - Implement redirect logic for unauthorized access
    - _Requirements: 1.3, 1.4, 2.6, 8.4, 9.4, 10.4, 11.4, 12.5_

- [ ] 16. Implement error handling and validation
  - [ ] 16.1 Create global error handler
    - Implement server/middleware/error.middleware.js with errorHandler and notFound functions
    - Add error logging
    - Return consistent error response format
    - _Requirements: All requirements benefit from proper error handling_
  - [ ] 16.2 Add input validation
    - Use express-validator for server-side validation
    - Create server/utils/validators.js with validation rules
    - Add validation to all API endpoints
    - Implement client-side form validation
    - _Requirements: 2.1, 5.3, 12.2_
  - [ ] 16.3 Implement frontend error handling
    - Create error handling utility in client/src/utils/helpers.js
    - Add try-catch blocks to all API calls
    - Display user-friendly error messages
    - Implement retry logic for network errors
    - _Requirements: All requirements benefit from proper error handling_

- [ ] 17. Set up environment configuration
  - [ ] 17.1 Create environment files
    - Create server/.env with Firebase credentials, port, and other config
    - Create client/.env with Firebase web config and API URL
    - Add .env files to .gitignore
    - _Requirements: All requirements depend on proper configuration_
  - [ ] 17.2 Create configuration modules
    - Create server/config files for loading environment variables
    - Create client configuration for API base URL
    - _Requirements: All requirements depend on proper configuration_

- [ ] 18. Implement security measures
  - [ ] 18.1 Add security middleware
    - Install and configure helmet for security headers
    - Configure CORS with proper origin restrictions
    - Implement rate limiting for API endpoints
    - Add request sanitization
    - _Requirements: All requirements benefit from security measures_
  - [ ] 18.2 Set up Firestore security rules
    - Create firestore.rules file
    - Define role-based read/write rules
    - Restrict direct database access
    - _Requirements: 1.3, 1.4_

- [ ] 19. Add logging and monitoring
  - [ ] 19.1 Implement logging system
    - Create server/utils/logger.js using winston or similar
    - Log all API requests and responses
    - Log errors with stack traces
    - Log security events (login attempts, unauthorized access)
    - _Requirements: All requirements benefit from logging_
  - [ ] 19.2 Add performance monitoring
    - Track API response times
    - Monitor database query performance
    - Log slow operations
    - _Requirements: All requirements benefit from monitoring_

- [ ] 20. Create helper utilities
  - [ ] 20.1 Create server utilities
    - Implement server/utils/helpers.js with common functions
    - Add date formatting utilities
    - Add calculation helpers (stock value, totals)
    - _Requirements: 2.2, 5.4, 6.4, 7.4, 8.2, 9.2, 10.2_
  - [ ] 20.2 Create client utilities
    - Implement client/src/utils/helpers.js with common functions
    - Create client/src/utils/constants.js for app constants
    - Add formatting utilities (currency, date)
    - _Requirements: All requirements benefit from utility functions_

- [ ] 21. Integrate all components and test workflows
  - [ ] 21.1 Wire up Admin workflow
    - Test complete Admin user journey: login → dashboard → add product → process sale → view reports → manage users
    - Verify all Admin-only features are accessible
    - Verify barcode generation and scanning
    - Test PDF report downloads
    - _Requirements: 1.1, 2.1, 5.1, 8.1, 9.1, 10.1, 11.1, 12.1, 13.1_
  - [ ] 21.2 Wire up Worker workflow
    - Test complete Worker user journey: login → dashboard → view products → process sale → view daily report
    - Verify Worker cannot access Admin-only features
    - Verify access denied messages display correctly
    - Test barcode scanning for sales
    - _Requirements: 1.1, 3.1, 5.1, 7.1, 13.2_
  - [ ] 21.3 Test inventory updates
    - Verify stock quantity decreases after sales
    - Verify low stock alerts trigger at 10% threshold
    - Verify sold out status when quantity reaches zero
    - Verify stock value calculations are correct
    - _Requirements: 5.6, 6.1, 6.2, 6.3, 6.4_
  - [ ] 21.4 Test role-based access control
    - Verify all Admin-only endpoints reject Worker requests
    - Verify Workers can only see their own sales in reports
    - Verify proper error messages for unauthorized access
    - _Requirements: 1.3, 1.4, 2.6, 7.2, 8.4, 9.4, 10.4, 11.4, 12.5_

- [ ]* 22. Write tests
  - [ ]* 22.1 Write backend unit tests
    - Test authentication middleware
    - Test role and permission middleware
    - Test controllers with mocked services
    - Test barcode generation service
    - Test PDF generation service
    - _Requirements: All requirements_
  - [ ]* 22.2 Write backend integration tests
    - Test API endpoints with authentication
    - Test role-based access control
    - Test sales transaction flow with inventory updates
    - Test report generation
    - _Requirements: All requirements_
  - [ ]* 22.3 Write frontend unit tests
    - Test components in isolation
    - Test custom hooks
    - Test utility functions
    - Test context providers
    - _Requirements: All requirements_
  - [ ]* 22.4 Write E2E tests
    - Test complete user workflows for Admin and Worker
    - Test role-based access restrictions
    - Test sales and inventory update flow
    - Test report generation and PDF downloads
    - _Requirements: All requirements_

- [ ] 23. Optimize and polish
  - [ ] 23.1 Optimize performance
    - Implement lazy loading for components
    - Add pagination to large lists
    - Optimize Firestore queries with proper indexes
    - Minimize bundle size
    - _Requirements: All requirements benefit from optimization_
  - [ ] 23.2 Polish UI/UX
    - Ensure consistent styling across all components
    - Add loading states to all async operations
    - Improve error messages
    - Add success confirmations
    - Ensure responsive design for mobile devices
    - _Requirements: All requirements benefit from good UX_
  - [ ] 23.3 Add final touches
    - Create README.md with setup instructions
    - Add code comments and documentation
    - Clean up console logs
    - Verify all internal CSS is properly organized
    - _Requirements: All requirements_
