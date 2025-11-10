# Firebase Admin SDK Setup

Your Firebase Web configuration has been set up in `client/.env`. Now you need to set up the Firebase Admin SDK for the backend.

## Steps to Get Firebase Admin Credentials:

### 1. Go to Firebase Console
Visit: https://console.firebase.google.com/project/productbarcodesystem/settings/serviceaccounts/adminsdk

### 2. Generate Private Key
1. Click on "Service accounts" tab
2. Click "Generate new private key" button
3. Click "Generate key" in the confirmation dialog
4. A JSON file will be downloaded (e.g., `productbarcodesystem-firebase-adminsdk-xxxxx.json`)

### 3. Set Up Server Credentials

**Option A: Using Service Account File (Recommended)**

1. Rename the downloaded file to `firebase-service-account.json`
2. Move it to `server/config/firebase-service-account.json`
3. Update `server/.env`:
```
PORT=5000
NODE_ENV=development
FIREBASE_SERVICE_ACCOUNT_PATH=./config/firebase-service-account.json
```

**Option B: Using Environment Variables**

Extract values from the downloaded JSON file and update `server/.env`:
```
PORT=5000
NODE_ENV=development
FIREBASE_PROJECT_ID=productbarcodesystem
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\n...\n-----END PRIVATE KEY-----\n"
FIREBASE_CLIENT_EMAIL=firebase-adminsdk-xxxxx@productbarcodesystem.iam.gserviceaccount.com
```

## Current Configuration Status

✅ **Client Firebase Config** - CONFIGURED
- API Key: AIzaSyC3u3IDvmI413M6a2cJkvmJcnAEoBc6-os
- Auth Domain: productbarcodesystem.firebaseapp.com
- Project ID: productbarcodesystem

⏳ **Server Firebase Admin** - NEEDS SETUP
- You need to download the service account JSON file
- Place it in `server/config/` folder

## After Setup

Once you've set up the Firebase Admin credentials:

1. **Enable Firestore Database:**
   - Go to: https://console.firebase.google.com/project/productbarcodesystem/firestore
   - Click "Create database"
   - Choose "Start in production mode"
   - Select a location
   - Click "Enable"

2. **Set Up Firestore Security Rules:**
   - Go to Firestore > Rules
   - Copy the rules from `FIREBASE_SETUP.md`
   - Publish the rules

3. **Start the Application:**
```bash
# Terminal 1 - Start Backend
cd server
npm run dev

# Terminal 2 - Start Frontend
cd client
npm start
```

## Verification

After setup, you should see:
- Backend: `✓ Firebase Admin SDK initialized successfully`
- Frontend: No Firebase errors in browser console
- You can register and login successfully

## Troubleshooting

If you see errors:
1. Check that the service account file exists and has valid JSON
2. Verify the path in `.env` is correct
3. Make sure Firestore is enabled in Firebase Console
4. Check that Authentication is enabled with Email/Password provider
