# Firebase Setup Guide

Follow these steps to configure Firebase for the Product Barcode System.

## Step 1: Create Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter project name (e.g., "product-barcode-system")
4. Accept terms and click "Continue"
5. Disable Google Analytics (optional) or configure it
6. Click "Create project"
7. Wait for project creation to complete

## Step 2: Enable Firebase Authentication

1. In your Firebase project, click "Authentication" in the left sidebar
2. Click "Get started"
3. Go to "Sign-in method" tab
4. Click on "Email/Password"
5. Enable "Email/Password" (first toggle)
6. Click "Save"

## Step 3: Create Firestore Database

1. Click "Firestore Database" in the left sidebar
2. Click "Create database"
3. Select "Start in production mode" (we'll add security rules later)
4. Choose a Cloud Firestore location (select closest to your users)
5. Click "Enable"

## Step 4: Get Firebase Web Configuration

1. Go to Project Settings (gear icon in left sidebar)
2. Scroll down to "Your apps" section
3. Click the web icon (</>) to add a web app
4. Enter app nickname (e.g., "Product Barcode Web")
5. Check "Also set up Firebase Hosting" (optional)
6. Click "Register app"
7. Copy the Firebase configuration object:

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

8. Update `client/.env` with these values:
```
REACT_APP_FIREBASE_API_KEY=AIza...
REACT_APP_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
REACT_APP_FIREBASE_PROJECT_ID=your-project-id
REACT_APP_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
REACT_APP_FIREBASE_MESSAGING_SENDER_ID=123456789
REACT_APP_FIREBASE_APP_ID=1:123456789:web:abc123
```

## Step 5: Generate Firebase Admin SDK Credentials

1. Go to Project Settings > Service Accounts
2. Click "Generate new private key"
3. Click "Generate key" in the confirmation dialog
4. A JSON file will be downloaded
5. Rename it to `firebase-service-account.json`
6. Move it to `server/config/firebase-service-account.json`

**Important:** Never commit this file to version control!

## Step 6: Update Server Environment Variables

Option A: Using Service Account File (Recommended)
```
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
```

Option B: Using Individual Environment Variables
```
FIREBASE_PROJECT_ID=your-project-id
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@your-project.iam.gserviceaccount.com
```

## Step 7: Set Up Firestore Security Rules

1. Go to Firestore Database > Rules
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Helper function to check if user is authenticated
    function isAuthenticated() {
      return request.auth != null;
    }
    
    // Helper function to check if user is admin
    function isAdmin() {
      return isAuthenticated() && 
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    // Helper function to check if user is the owner
    function isOwner(userId) {
      return isAuthenticated() && request.auth.uid == userId;
    }
    
    // Users collection
    match /users/{userId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update: if isAdmin() || isOwner(userId);
      allow delete: if isAdmin();
    }
    
    // Products collection
    match /products/{productId} {
      allow read: if isAuthenticated();
      allow create, update, delete: if isAdmin();
    }
    
    // Sales collection
    match /sales/{saleId} {
      allow read: if isAuthenticated();
      allow create: if isAuthenticated();
      allow update, delete: if isAdmin();
    }
  }
}
```

3. Click "Publish"

## Step 8: Create Firestore Indexes

1. Go to Firestore Database > Indexes
2. Create composite indexes:

**Products Index:**
- Collection: `products`
- Fields: `stockStatus` (Ascending), `name` (Ascending)

**Sales Index:**
- Collection: `sales`
- Fields: `processedBy` (Ascending), `timestamp` (Descending)

**Sales Date Index:**
- Collection: `sales`
- Fields: `date` (Ascending), `timestamp` (Descending)

## Step 9: Verify Setup

1. Start the backend server:
```bash
cd server
npm run dev
```

2. Check the console for Firebase connection success
3. Visit `http://localhost:5000/health` to verify server is running

4. Start the frontend:
```bash
cd client
npm start
```

5. The app should load without Firebase errors

## Troubleshooting

### Error: "Firebase Admin SDK initialization failed"
- Check that `firebase-service-account.json` exists in `server/config/`
- Verify the file has valid JSON format
- Check environment variables are set correctly

### Error: "Firebase app not initialized"
- Verify all `REACT_APP_FIREBASE_*` variables are set in `client/.env`
- Restart the React development server after changing `.env`

### Error: "Permission denied" in Firestore
- Check Firestore security rules are published
- Verify user is authenticated
- Check user role in Firestore `users` collection

### Error: "Invalid API key"
- Verify the API key in `client/.env` matches Firebase Console
- Check for extra spaces or quotes in `.env` file

## Next Steps

After completing Firebase setup:
1. Test user registration and login
2. Create the first admin user
3. Start adding products
4. Test the complete workflow

## Security Best Practices

1. ✅ Never commit `firebase-service-account.json` to Git
2. ✅ Never commit `.env` files with real credentials
3. ✅ Use environment variables for all sensitive data
4. ✅ Enable Firestore security rules in production
5. ✅ Regularly rotate Firebase credentials
6. ✅ Use HTTPS in production
7. ✅ Enable Firebase App Check for additional security
