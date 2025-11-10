# Implementation Plan

- [ ] 1. Add controller function for name-based product query
  - Create `getProductByName` function in `server/controllers/product.controller.js`
  - Extract and decode the name parameter from the request
  - Use `firebaseService.queryDocuments` with name field condition
  - Handle empty results with 404 response
  - Handle errors with 500 response and logging
  - Return formatted JSON response matching existing API patterns
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.3, 2.4, 2.5, 3.1, 3.2, 3.3, 4.1, 4.2, 4.3, 4.4_

- [ ] 2. Register new API route
  - Add route definition in `server/routes/product.routes.js`
  - Define GET endpoint at `/by-name/:name`
  - Apply authentication middleware
  - Position route before the `/:id` route to prevent conflicts
  - Export the new controller function
  - _Requirements: 2.1, 2.2_

- [ ]* 3. Test the implementation
  - Test basic name query with exact product name
  - Test URL-encoded names with spaces and special characters
  - Test case-sensitive matching behavior
  - Test 404 response for non-existent products
  - Test authentication requirement
  - Verify response format consistency with other endpoints
  - _Requirements: 1.1, 1.2, 1.3, 1.4, 2.4, 2.5, 3.1, 3.2, 3.3, 4.1, 4.2, 4.4_
