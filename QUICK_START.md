# 🚀 Quick Start Guide

## ⚡ Get Your System Running in 5 Minutes!

---

## Step 1: Firebase Admin Setup (2 minutes)

1. **Download Service Account Key:**
   - Visit: https://console.firebase.google.com/project/productbarcodesystem/settings/serviceaccounts/adminsdk
   - Click "Generate new private key"
   - Download the JSON file

2. **Place the File:**
   ```bash
   # Rename downloaded file to: firebase-service-account.json
   # Move it to: server/config/firebase-service-account.json
   ```

3. **Verify server/.env:**
   ```env
   PORT=5000
   NODE_ENV=development
   FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
   ```

---

## Step 2: Enable Firestore (1 minute)

1. Go to: https://console.firebase.google.com/project/productbarcodesystem/firestore
2. Click "Create database"
3. Choose "Start in production mode"
4. Select location → Click "Enable"

---

## Step 3: Set Security Rules (1 minute)

1. In Firestore, go to "Rules" tab
2. Copy-paste these rules:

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

---

## Step 4: Start Servers (1 minute)

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

Wait for: `✓ Firebase Admin SDK initialized successfully`

**Terminal 2 - Frontend:**
```bash
cd client
npm start
```

Browser opens at: http://localhost:3000

---

## Step 5: Create Admin Account (30 seconds)

1. Click "Register here"
2. Fill in:
   - Name: Your Name
   - Email: admin@example.com
   - Password: admin123 (or your choice)
3. Click "Register"

**Done!** You're now in the Admin Dashboard! 🎉

---

## 🎯 Quick Test

### Test 1: Add a Product
1. Click "Products" in sidebar
2. Click "+ Add Product"
3. Fill in:
   - Name: Test Product
   - Category: Electronics
   - Quantity: 100
   - Price: 50
4. Click "Add Product"

### Test 2: Make a Sale
1. Click "Sales" → "New Sale"
2. Search "Test Product"
3. Click to add to cart
4. Enter quantity: 5
5. Click "Complete Sale"
6. View invoice!

### Test 3: View Reports
1. Click "Reports" → "Daily Report"
2. See your sale!

---

## 🎨 What You Can Do Now

### As Admin:
- ✅ Manage products
- ✅ Process sales
- ✅ View all reports
- ✅ Add workers
- ✅ Generate barcodes
- ✅ View dashboard

### Add a Worker:
1. Go to "Users"
2. Click "Add Worker"
3. Create worker account
4. Logout → Login as worker
5. See limited access!

---

## 🐛 Troubleshooting

### Backend Error?
```bash
# Check if service account file exists:
ls server/config/firebase-service-account.json

# If not found, repeat Step 1
```

### Frontend Error?
```bash
# Restart frontend:
# Press Ctrl+C in terminal
npm start
```

### Can't Login?
- Check Firebase Authentication is enabled
- Check Firestore is created
- Check security rules are published

---

## 📱 Access URLs

- **Frontend:** http://localhost:3000
- **Backend:** http://localhost:5000
- **Health Check:** http://localhost:5000/health

---

## 🎉 You're All Set!

Your Product Barcode System is running!

**Next Steps:**
- Add more products
- Create some sales
- Explore reports
- Add worker accounts
- Test barcode scanning

---

## 📚 Need More Help?

- `SETUP_AND_RUN.md` - Detailed setup
- `FIREBASE_ADMIN_SETUP.md` - Firebase help
- `COMPLETED_FEATURES.md` - Feature list
- `PROJECT_COMPLETE.md` - Full overview

---

## 🚀 Happy Selling!

Enjoy your new inventory management system!
