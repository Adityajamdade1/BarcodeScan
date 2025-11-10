# Firestore Index Fix for Sales History

## Problem
Sales History page shows "Failed to load sales" error because Firestore requires an index for the sales query.

## Solution

### Step 1: Go to Firestore Indexes
Open this link:
```
https://console.firebase.google.com/project/productbarcodesystem/firestore/indexes
```

### Step 2: Create Composite Index

Click **"Create Index"** and enter these details:

**Collection ID:** `sales`

**Fields to index:**
1. Field path: `timestamp`
   - Query scope: `Collection`
   - Order: `Descending`

2. Field path: `__name__`
   - Query scope: `Collection`  
   - Order: `Descending`

**Query scope:** Collection

### Step 3: Create the Index

Click **"Create"** button.

⏳ Index creation takes 2-5 minutes. You'll see status as "Building..."

### Step 4: Wait for Index to Build

Once status shows "Enabled" (green checkmark), refresh your Sales History page.

---

## Alternative: Use Error Link

1. Open Sales History page
2. Open browser console (F12)
3. Look for error message with Firestore link
4. Click the link - it will auto-create the index
5. Wait 2-5 minutes for index to build
6. Refresh the page

---

## After Index is Created

✅ Sales History will load properly
✅ You can view all sales records
✅ Filtering and sorting will work

---

## Note

This is a one-time setup. Once the index is created, it will work permanently.
