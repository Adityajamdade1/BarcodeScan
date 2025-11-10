# Product Barcode System - Setup and Run Guide

## 🎉 Your Application is Ready!

All components have been created. Follow these steps to run your application.

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase account (already configured)

## 🔧 Setup Steps

### Step 1: Firebase Admin SDK Setup

**IMPORTANT:** You need to download the Firebase Admin service account key.

1. Go to: https://console.firebase.google.com/project/productbarcodesystem/settings/serviceaccounts/adminsdk
2. Click "Generate new private key"
3. Download the JSON file
4. Rename it to `firebase-service-account.json`
5. Place it in `server/config/firebase-service-account.json`

### Step 2: Update Server Environment

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
```

### Step 3: Enable Firestore Database

1. Go to: https://console.firebase.google.com/project/productbarcodesystem/firestore
2. Click "Create database"
3. Choose "Start in production mode"
4. Select your preferred location
5. Click "Enable"

### Step 4: Set Up Firestore Security Rules

1. Go to Firestore > Rules tab
2. Replace with these rules:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function isAuthenticated() {
      return request.auth != null;
    }
    
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAdmin() || request.auth.uid == userId;
      allow delete: if isAdmin();
    }
    
    match /products/{productId} {
      allow read: if isAuthenticated();
      allow create, update, delete: if isAdmin();
    }
    
    match /sales/{saleId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update, delete: if isAdmin();
    }
  }
}
```

3. Click "Publish"

### Step 5: Enable Authentication

1. Go to: https://console.firebase.google.com/project/productbarcodesystem/authentication
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Enable "Email/Password"
5. Click "Save"

## 🚀 Running the Application

### Start Backend Server

```bash
cd server
npm run dev
```

You should see:
```
✓ Firebase Admin SDK initialized successfully
Server is running on port 5000
```

### Start Frontend (New Terminal)

```bash
cd client
npm start
```

The app will open at: http://localhost:3000

## 👤 First Time Setup

### 1. Register Admin Account

1. Go to http://localhost:3000/register
2. Create your admin account:
   - Name: Your Name
   - Email: admin@example.com
   - Password: (min 6 characters)
3. Click "Register"

### 2. You're Ready!

After registration, you'll be redirected to the Admin Dashboard.

## 🎯 Application Features

### Admin Features ✅
- ✅ Dashboard with statistics
- ✅ Add/Edit/Delete Products
- ✅ Generate Barcodes
- ✅ Process Sales
- ✅ View All Reports (Daily/Monthly/Overall)
- ✅ Manage Workers
- ✅ View Complete Sales History

### Worker Features ✅
- ✅ Dashboard with own statistics
- ✅ View Products (Read-only)
- ✅ Process Sales
- ✅ Scan Barcodes
- ✅ View Own Daily Sales

## 📱 Application Routes

### Public Routes
- `/login` - Login page
- `/register` - Admin registration

### Admin Routes
- `/admin/dashboard` - Admin dashboard
- `/products` - Product list
- `/products/add` - Add product
- `/products/edit/:id` - Edit product
- `/products/:id` - Product details
- `/sales` - Sales list
- `/sales/new` - Create sale
- `/sales/:id` - Sale invoice
- `/reports/daily` - Daily report
- `/reports/monthly` - Monthly report
- `/reports/overall` - Overall report
- `/users` - User management
- `/users/add-worker` - Add worker

### Worker Routes
- `/worker/dashboard` - Worker dashboard
- `/products` - View products
- `/sales/new` - Create sale
- `/reports/daily` - Own daily report

## 🔍 Testing the Application

### Test Product Management
1. Login as Admin
2. Go to Products
3. Click "Add Product"
4. Fill in details:
   - Name: Test Product
   - Category: Electronics
   - Quantity: 100
   - Price: 50
5. Click "Add Product"

### Test Sales
1. Go to Sales > New Sale
2. Search for product or scan barcode
3. Add to cart
4. Complete sale
5. View invoice

### Test Reports
1. Go to Reports > Daily Report
2. View today's sales
3. Try Monthly and Overall reports

### Test User Management
1. Go to Users
2. Click "Add Worker"
3. Create worker account
4. Logout and login as worker
5. Verify limited access

## 🐛 Troubleshooting

### Backend won't start
- Check Firebase service account file exists
- Verify `.env` configuration
- Check port 5000 is not in use

### Frontend shows Firebase errors
- Verify `.env` has correct Firebase config
- Restart the development server
- Clear browser cache

### Can't login/register
- Check Firebase Authentication is enabled
- Verify Firestore is created
- Check browser console for errors

### Products/Sales not saving
- Verify Firestore security rules are published
- Check backend console for errors
- Ensure user is authenticated

## 📊 Database Collections

Your Firestore will have these collections:
- `users` - User accounts (Admin/Worker)
- `products` - Product inventory
- `sales` - Sales transactions

## 🎨 UI Features

- ✨ Beautiful, modern design
- 📱 Fully responsive (mobile-friendly)
- 🎯 Role-based UI (Admin vs Worker)
- 🔍 Search and filter capabilities
- 📊 Real-time stock updates
- ⚠️ Low stock alerts
- 🖨️ Printable invoices

## 🔐 Security Features

- ✅ Firebase Authentication
- ✅ Role-based access control
- ✅ JWT token validation
- ✅ Firestore security rules
- ✅ Input validation
- ✅ Protected API endpoints

## 📝 Next Steps

1. Complete Firebase setup (Steps 1-5 above)
2. Start both servers
3. Register your admin account
4. Add some products
5. Create test sales
6. Add worker accounts
7. Explore all features!

## 🆘 Need Help?

Check these files for more information:
- `FIREBASE_ADMIN_SETUP.md` - Detailed Firebase setup
- `FIREBASE_SETUP.md` - Complete Firebase guide
- `README.md` - Project overview
- `COMPLETED_FEATURES.md` - Feature list

## 🎉 Enjoy Your Product Barcode System!

Your complete inventory management system is ready to use!
