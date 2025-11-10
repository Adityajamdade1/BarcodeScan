# Design Document

## Overview

This feature adds name-based product querying capability to the existing product management system. Currently, products are stored in Firestore with sanitized names as document IDs (e.g., "apple-juice"), but the actual product name field stores the original display name (e.g., "Apple Juice"). This design enables direct querying by the display name without requiring knowledge of the sanitized document ID.

The implementation leverages the existing `queryDocuments` method in the Firebase service to perform a Firestore query on the `name` field, returning the matching product document.

## Architecture

### System Components

The feature integrates into the existing three-tier architecture:

1. **Route Layer** (`product.routes.js`): Defines the new API endpoint
2. **Controller Layer** (`product.controller.js`): Handles HTTP request/response and validation
3. **Service Layer** (`firebase.service.js`): Executes Firestore queries (no changes needed)

### Data Flow

```
Client Request (GET /api/products/by-name/:name)
    ↓
Authentication Middleware
    ↓
Product Controller (getProductByName)
    ↓
Firebase Service (queryDocuments)
    ↓
Firestore Query (where name == value)
    ↓
Response (Product data or 404)
```

## Components and Interfaces

### 1. API Endpoint

**Route Definition:**
```javascript
GET /api/products/by-name/:name
```

**Authentication:** Required (both Admin and Worker roles)

**URL Parameters:**
- `name` (string, required): The exact product display name (URL-encoded)

**Response Format:**
```javascript
// Success (200)
{
  "success": true,
  "data": {
    "id": "apple-juice",
    "name": "Apple Juice",
    "category": "Beverages",
    "price": 50,
    "stock": 100,
    // ... other product fields
  }
}

// Not Found (404)
{
  "success": false,
  "error": {
    "message": "Product not found with this name"
  }
}

// Server Error (500)
{
  "success": false,
  "error": {
    "message": "Failed to retrieve product",
    "details": "error details"
  }
}
```

### 2. Controller Function

**Function Signature:**
```javascript
export const getProductByName = async (req, res) => { ... }
```

**Responsibilities:**
- Extract and decode the `name` parameter from the URL
- Call Firebase service to query by name field
- Handle empty results (404 response)
- Handle errors (500 response)
- Return formatted JSON response

**Implementation Pattern:**
The function follows the same pattern as the existing `getProductByBarcode` controller, using `queryDocuments` with a `where` condition on the `name` field.

### 3. Firebase Service Integration

**Existing Method Used:**
```javascript
firebaseService.queryDocuments(collection, conditions)
```

**Query Conditions:**
```javascript
[['name', '==', decodedName]]
```

**No modifications needed** - the existing `queryDocuments` method already supports the required functionality.

## Data Models

### Product Document Structure

The existing product document structure in Firestore:

```javascript
{
  id: "sanitized-product-name",  // Document ID
  name: "Original Product Name",  // Display name (query target)
  category: "string",
  price: number,
  stock: number,
  barcode: "string",
  stockStatus: "string",
  createdAt: "ISO timestamp",
  updatedAt: "ISO timestamp",
  createdBy: "user-uid"
}
```

**Key Field:** The `name` field stores the original, user-facing product name and will be used for querying.

## Error Handling

### Error Scenarios

1. **Product Not Found**
   - Condition: Query returns empty array
   - Response: 404 status with descriptive message
   - Logging: Not required (expected scenario)

2. **Firestore Query Error**
   - Condition: Firebase service throws an error
   - Response: 500 status with error details
   - Logging: Console error with full error object

3. **URL Decoding Issues**
   - Condition: Malformed URL encoding
   - Handling: Express automatically decodes URL parameters
   - Fallback: Natural 404 if decoded name doesn't match

### Error Response Consistency

All error responses follow the existing API pattern:
```javascript
{
  success: false,
  error: {
    message: "Human-readable message",
    details: "Technical details (optional)"
  }
}
```

## Testing Strategy

### Manual Testing Approach

1. **Basic Name Query**
   - Create a product with name "Test Product"
   - Query: `GET /api/products/by-name/Test Product`
   - Expected: Product data returned

2. **URL Encoding**
   - Query: `GET /api/products/by-name/Test%20Product`
   - Expected: Same product data returned

3. **Special Characters**
   - Create product: "Product & Co."
   - Query: `GET /api/products/by-name/Product%20%26%20Co.`
   - Expected: Product data returned

4. **Case Sensitivity**
   - Query: `GET /api/products/by-name/test product`
   - Expected: 404 (case-sensitive matching)

5. **Non-existent Product**
   - Query: `GET /api/products/by-name/NonExistent`
   - Expected: 404 with appropriate message

6. **Authentication**
   - Query without token: Expected 401
   - Query with valid token: Expected 200 or 404

### Integration Points

- Verify compatibility with existing authentication middleware
- Ensure response format matches other product endpoints
- Confirm no impact on existing product query methods

## Implementation Notes

### Route Ordering

The new route must be defined **before** the `/:id` route in `product.routes.js` to prevent "by-name" from being interpreted as a product ID:

```javascript
// Correct order:
router.get('/barcode/:code', ...);
router.get('/by-name/:name', ...);  // New route
router.get('/:id', ...);
```

### URL Encoding Handling

Express automatically decodes URL parameters, so `req.params.name` will contain the decoded string. No manual decoding is required.

### Query Performance

Firestore queries on non-indexed fields may be slower for large collections. The `name` field should be indexed if the collection grows significantly. However, for typical product catalogs (hundreds to thousands of products), performance should be acceptable without additional indexing.

### Alternative Approaches Considered

1. **Client-side filtering**: Rejected because it requires fetching all products
2. **Full-text search**: Rejected as overkill for exact name matching
3. **Composite index on name**: Not needed for simple equality queries
