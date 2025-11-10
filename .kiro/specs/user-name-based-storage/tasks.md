# Implementation Plan

- [ ] 1. Create name sanitization utility
  - Create `server/utils/name-sanitizer.js` with `sanitizeName()` and `validateNameFormat()` functions
  - Implement logic to convert names to lowercase, replace spaces with hyphens, remove special characters
  - Add validation to ensure names are at least 2 characters and contain valid characters
  - _Requirements: 1.3_

- [ ]* 1.1 Write unit tests for name sanitization
  - Test various name formats (spaces, special characters, unicode)
  - Test edge cases (empty strings, very long names, numbers)
  - _Requirements: 1.3_

- [ ] 2. Update User model with new schema
  - Add `sanitizedName` field to UserSchema in `server/models/User.model.js`
  - Update `createUser()` function to generate and include sanitized name
  - Add validation to prevent name field updates in `updateUser()` function
  - _Requirements: 1.1, 3.1_

- [ ] 3. Add name uniqueness checking to Firebase service
  - Add `checkNameExists(sanitizedName)` method to `server/services/firebase.service.js`
  - Add `getUserByUid(uid)` method to query users by UID field
  - Implement query logic to find user documents by UID for authentication middleware
  - _Requirements: 1.2, 2.5_

- [ ] 4. Update user controller for name-based operations
- [ ] 4.1 Update createWorker() function
  - Import and use name sanitization utility
  - Check if sanitized name already exists before creating user
  - Return 409 error if name is already taken
  - Create user document with sanitized name as document ID
  - Store both original name and sanitized name in document
  - _Requirements: 1.1, 1.2, 1.4_

- [ ] 4.2 Update getUserById() to getUserByName()
  - Change function to accept name parameter instead of UID
  - Sanitize the name parameter before lookup
  - Use sanitized name to fetch document from Firestore
  - _Requirements: 2.1_

- [ ] 4.3 Update updateUser() function
  - Add validation to reject name field updates
  - Return 400 error with message "User names cannot be changed after account creation"
  - Continue using sanitized name as document ID for updates
  - _Requirements: 3.1, 3.2_

- [ ] 4.4 Update deleteUser() function
  - Change to accept name parameter instead of UID
  - Sanitize name parameter before deletion
  - Fetch user document to get UID for Firebase Auth deletion
  - Delete from both Firebase Auth (using UID) and Firestore (using sanitized name)
  - _Requirements: 2.3_

- [ ] 5. Update authentication middleware
  - Modify `server/middleware/auth.middleware.js` to query user by UID field after token verification
  - Use `getUserByUid()` method from Firebase service
  - Attach full user document to `req.user` object
  - Handle case where user document is not found (return 401)
  - _Requirements: 2.5_

- [ ] 6. Update API routes to use name parameters
  - Change route parameters from `:id` to `:name` in `server/routes/user.routes.js`
  - Update route paths: `GET /api/users/:name`, `PUT /api/users/:name`, `DELETE /api/users/:name`
  - _Requirements: 2.4_

- [ ] 7. Create migration script
- [ ] 7.1 Implement migration logic
  - Create `server/migrations/migrate-users-to-names.js`
  - Fetch all existing user documents from Firestore
  - For each user, generate sanitized name and check for conflicts
  - Handle name conflicts by appending number suffix
  - Create new documents with sanitized names as IDs
  - Copy all fields and add sanitizedName field
  - Verify each migration before proceeding to next user
  - _Requirements: 4.1, 4.2, 4.3_

- [ ] 7.2 Add migration logging and cleanup
  - Log all migration operations to file
  - After successful migration, delete old UID-based documents
  - Create summary report of migration results
  - _Requirements: 4.4, 4.5_

- [ ]* 7.3 Create migration rollback script
  - Create script to restore UID-based structure if needed
  - Test rollback on sample data
  - _Requirements: 4.3_

- [ ] 8. Update client user service
  - Update `client/src/services/user.service.js` to use names instead of UIDs
  - Change `getUserById(id)` to `getUserByName(name)`
  - Update `updateUser(name, data)` to use name parameter
  - Update `deleteUser(name)` to use name parameter
  - _Requirements: 2.4_

- [ ] 9. Update client components
- [ ] 9.1 Update UserManagement component
  - Modify `client/src/components/Users/UserManagement.jsx` to use names for operations
  - Update delete and edit handlers to pass user names instead of UIDs
  - Update user list display to show names as identifiers
  - _Requirements: 2.4, 3.3_

- [ ] 9.2 Update AddWorker component
  - Add name uniqueness validation feedback in `client/src/components/Users/AddWorker.jsx`
  - Display error message when duplicate name is detected
  - Show validation message for invalid name formats
  - _Requirements: 1.2, 1.4_

- [ ] 9.3 Update other components referencing user IDs
  - Search for and update any components that reference user UIDs
  - Replace with name-based references where appropriate
  - Ensure consistent display of user names across UI
  - _Requirements: 3.3_

- [ ]* 10. Write integration tests
  - Test user creation with name-based storage
  - Test duplicate name rejection
  - Test authentication flow with name-based documents
  - Test user retrieval, update, and deletion by name
  - _Requirements: 1.1, 1.2, 2.1, 2.2, 2.3_

- [ ]* 11. Test migration script
  - Create test users with various name formats
  - Run migration script on test data
  - Verify all users migrated correctly
  - Test authentication after migration
  - _Requirements: 4.1, 4.2, 4.3_
