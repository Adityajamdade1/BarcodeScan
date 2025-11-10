# Login Issue Fix Guide

## Problem
User login is not working in the Product Barcode System.

## Root Causes Identified
1. ✓ Firebase Admin credentials are properly configured
2. ✗ Servers are not currently running
3. Need to verify Firebase Authentication is enabled in Firebase Console

## Solution Steps

### Step 1: Start the Backend Server
```bash
cd server
npm start
```

The server should start on `http://localhost:5000`

### Step 2: Start the Frontend Client (in a new terminal)
```bash
cd client
npm start
```

The client should start on `http://localhost:3000`

### Step 3: Verify Firebase Authentication is Enabled
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `productbarcodesystem`
3. Go to **Authentication** → **Sign-in method**
4. Ensure **Email/Password** is enabled
5. If not enabled, click on it and enable it

### Step 4: Test Login
1. Open `http://localhost:3000` in your browser
2. If you don't have an account, register first at `/register`
3. Try logging in with your credentials

## Common Login Errors and Solutions

### Error: "Firebase service not available"
- **Cause**: Server can't connect to Firebase Admin
- **Fix**: Check that `server/config/firebase-service-account.json` exists and is valid

### Error: "No user found with this email"
- **Cause**: User doesn't exist in Firebase Authentication
- **Fix**: Register a new account first

### Error: "Incorrect password"
- **Cause**: Wrong password entered
- **Fix**: Double-check your password or reset it in Firebase Console

### Error: "User account is deactivated"
- **Cause**: User's `isActive` field is set to false in Firestore
- **Fix**: Update the user document in Firestore to set `isActive: true`

### Error: Network/Connection errors
- **Cause**: Backend server not running or wrong API URL
- **Fix**: 
  - Ensure server is running on port 5000
  - Check `client/.env` has `REACT_APP_API_URL=http://localhost:5000/api`

## Verification Checklist

- [ ] Backend server is running on port 5000
- [ ] Frontend client is running on port 3000
- [ ] Firebase Authentication Email/Password is enabled
- [ ] Service account file exists at `server/config/firebase-service-account.json`
- [ ] User account exists in Firebase Authentication
- [ ] User document exists in Firestore `users` collection
- [ ] User's `isActive` field is `true`

## Testing the Login Flow

### Manual Test:
1. Open browser console (F12)
2. Go to `http://localhost:3000/login`
3. Enter credentials and click Login
4. Check console for any errors
5. Check Network tab for API calls to `/api/auth/login`

### Expected Flow:
1. User enters email/password
2. Frontend calls Firebase `signInWithEmailAndPassword()`
3. Firebase returns user with ID token
4. Frontend calls backend `/api/auth/login` with token
5. Backend verifies token and returns user details
6. User is redirected to dashboard

## Need More Help?

If login still doesn't work after following these steps:
1. Check browser console for JavaScript errors
2. Check server terminal for backend errors
3. Verify Firebase project settings match your configuration
4. Ensure you're using the correct Firebase project
