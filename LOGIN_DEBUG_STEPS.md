# Login Debug Steps

## What I Fixed

I've added detailed logging to the backend to help diagnose the login issue. The server will now log:
- When a login attempt is made
- If the user is found in Firebase Auth
- If the user document exists in Firestore
- Any errors that occur

## How to Test

### Step 1: Try to Login
1. Open your browser to `http://localhost:3000/login` (or whatever port your client is running on)
2. Enter your email and password
3. Click Login

### Step 2: Check Server Logs
Look at your server terminal. You should see logs like:

```
Login attempt for email: your@email.com
User found in Firebase Auth: abc123xyz
Fetching user document from Firestore for UID: abc123xyz
User document from Firestore: Found (or Not found)
Login successful for user: abc123xyz
```

### Step 3: Identify the Issue

#### If you see "User document from Firestore: Not found"
This means the user exists in Firebase Authentication but the Firestore document wasn't created during registration.

**Solution**: Register again with a new email, or manually create the Firestore document.

#### If you see "Firebase Auth error: auth/user-not-found"
This means the user doesn't exist in Firebase Authentication at all.

**Solution**: Register first before trying to login.

#### If you see other errors
Check the error message in the server logs and the browser console.

## Common Issues and Fixes

### Issue 1: User exists in Auth but not in Firestore

This happens if registration partially failed. To fix:

**Option A: Register with a new email**
- Use a different email address to register

**Option B: Manually create the Firestore document**
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `productbarcodesystem`
3. Go to Firestore Database
4. Create a collection called `users`
5. Add a document with ID = your Firebase Auth UID
6. Add these fields:
   - `email`: your email
   - `name`: your name
   - `role`: "admin" or "worker"
   - `isActive`: true
   - `createdAt`: current timestamp
   - `lastLogin`: current timestamp

### Issue 2: CORS errors

If you see CORS errors in the browser console:
- Make sure the backend server is running
- Check that `REACT_APP_API_URL` in `client/.env` matches your backend URL

### Issue 3: Network errors

If you see "Network Error" or "Failed to fetch":
- Verify the backend server is running on port 5000
- Check that there are no firewall issues
- Try accessing `http://localhost:5000/health` directly in your browser

## What to Share

If login still doesn't work, please share:
1. The exact error message you see in the browser
2. The server logs from your terminal (the lines that appear when you try to login)
3. Any errors in the browser console (F12 → Console tab)

This will help me identify the exact issue!
