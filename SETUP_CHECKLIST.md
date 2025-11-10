# Setup Checklist - Product Barcode System

## Current Status: Firebase Admin Setup Required ⚠️

Your application is almost ready! Follow these steps to complete the setup.

---

## ✅ Already Completed

- [x] Project structure created
- [x] Dependencies installed
- [x] Client Firebase config set up
- [x] Server is running (but needs Firebase Admin)
- [x] Frontend is accessible

---

## 🔧 Required: Firebase Admin Setup

### Step 1: Download Service Account Key

1. Go to: https://console.firebase.google.com/project/productbarcodesystem/settings/serviceaccounts/adminsdk
2. Click **"Generate new private key"**
3. Click **"Generate key"** to confirm
4. Save the downloaded JSON file

### Step 2: Install the Key

1. Rename the file to: `firebase-service-account.json`
2. Place it in: `D:\ProductBarcode\server\config\firebase-service-account.json`

### Step 3: Restart Server

```bash
cd server
npm run dev
```

You should see:
```
✓ Firebase Admin SDK initialized successfully
Server is running on port 5000
```

---

## 🚀 After Firebase Setup

### Enable Firestore Database

1. Go to: https://console.firebase.google.com/project/productbarcodesystem/firestore
2. Click **"Create database"**
3. Choose **"Start in production mode"**
4. Select your preferred location
5. Click **"Enable"**

### Set Up Firestore Security Rules

Go to Firestore → Rules and paste:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Products - Admin can write, authenticated users can read
    match /products/{productId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Sales - Workers and admins can write, authenticated users can read
    match /sales/{saleId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        (get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin' ||
         get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'worker');
    }
    
    // Reports - Authenticated users can read
    match /reports/{reportId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && 
        get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
  }
}
```

---

## 🎯 Running the Application

### Terminal 1 - Backend
```bash
cd server
npm run dev
```

### Terminal 2 - Frontend
```bash
cd client
npm start
```

### Access the Application
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

---

## 📝 First Time Usage

### 1. Register First Admin User

When you first register a user, they won't have a role assigned. You need to manually set it in Firestore:

1. Register a user through the UI
2. Go to Firestore Console: https://console.firebase.google.com/project/productbarcodesystem/firestore
3. Find the `users` collection
4. Find your user document
5. Add a field:
   - Field: `role`
   - Type: `string`
   - Value: `admin`
6. Add another field:
   - Field: `permissions`
   - Type: `array`
   - Values: `["manage_products", "manage_sales", "manage_users", "view_reports", "generate_barcodes"]`

### 2. Login and Start Using

After setting the role, log out and log back in. You'll now have admin access!

---

## 🐛 Troubleshooting

### Server won't start
- Check that `firebase-service-account.json` exists in `server/config/`
- Verify the file is valid JSON
- Check `server/.env` has correct path

### Login fails with 500 error
- Firebase Admin not initialized - follow Step 1-3 above
- Check server console for error messages

### Connection refused errors
- Make sure server is running on port 5000
- Check if another process is using port 5000

### Frontend can't connect to backend
- Verify `client/.env` has `REACT_APP_API_URL=http://localhost:5000`
- Check CORS is enabled on server
- Restart both frontend and backend

---

## 📚 Additional Resources

- `FIREBASE_ADMIN_SETUP.md` - Detailed Firebase setup
- `FIREBASE_SETUP.md` - Firebase configuration details
- `README.md` - Project overview
- `.kiro/specs/product-barcode-system/` - Full project specifications

---

## ✨ Features Available After Setup

- ✅ User authentication (login/register)
- ✅ Role-based access control (Admin/Worker)
- ✅ Product management (CRUD operations)
- ✅ Barcode generation and scanning
- ✅ Sales recording and tracking
- ✅ Invoice generation
- ✅ Daily, monthly, and overall reports
- ✅ User management (Admin only)
- ✅ Permission-based UI rendering

---

**Need Help?** Check the error messages in:
- Browser console (F12)
- Server terminal
- Network tab in browser DevTools
