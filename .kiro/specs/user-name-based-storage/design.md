# Design Document: User Name-Based Storage

## Overview

This design document outlines the approach for migrating from Firebase UID-based document storage to user name-based document storage in Firestore. The change affects the user collection structure, API endpoints, authentication middleware, and requires a data migration strategy.

## Architecture

### Current Architecture
- Users are stored in Firestore with Firebase UID as document ID
- Document structure: `/users/{uid}` → `{uid, email, name, role, ...}`
- All operations use UID for document lookups

### New Architecture
- Users will be stored with sanitized name as document ID
- Document structure: `/users/{sanitized-name}` → `{uid, email, name, role, ...}`
- Firebase UID will be retained as a field for authentication
- All operations will use sanitized name for document lookups

## Components and Interfaces

### 1. Name Sanitization Utility

**Purpose:** Convert user names into valid Firestore document IDs

**Location:** `server/utils/name-sanitizer.js`

**Functions:**
- `sanitizeName(name)` - Converts name to lowercase, removes special characters, replaces spaces with hyphens
- `validateNameFormat(name)` - Ensures name meets minimum requirements (2+ characters, valid characters)

**Rules:**
- Convert to lowercase
- Replace spaces with hyphens
- Remove special characters except hyphens
- Trim leading/trailing hyphens
- Ensure uniqueness by checking Firestore before creation

**Example:**
```javascript
"Sam Kumar" → "sam-kumar"
"John O'Brien" → "john-obrien"
"María García" → "maria-garcia"
```

### 2. User Model Updates

**Location:** `server/models/User.model.js`

**Changes:**
- Add `sanitizedName` field to UserSchema
- Update `createUser()` to generate and include sanitized name
- Add validation to ensure name uniqueness
- Keep `uid` field for authentication purposes

**New Schema:**
```javascript
{
  uid: 'string',              // Firebase UID (for auth)
  email: 'string',
  name: 'string',             // Original name
  sanitizedName: 'string',    // Document ID (sanitized)
  role: 'string',
  createdAt: 'timestamp',
  createdBy: 'string',
  isActive: 'boolean',
  lastLogin: 'timestamp',
  updatedAt: 'timestamp'
}
```

### 3. Firebase Service Updates

**Location:** `server/services/firebase.service.js`

**Changes:**
- Add `getUserByName(name)` method
- Add `checkNameExists(sanitizedName)` method
- Update existing methods to work with name-based IDs
- No changes needed to core CRUD operations (they already accept custom docId)

### 4. User Controller Updates

**Location:** `server/controllers/user.controller.js`

**Changes:**

**createWorker():**
- Sanitize the provided name
- Check if sanitized name already exists in Firestore
- If exists, return error "Name already taken"
- Create user with sanitized name as document ID
- Store both original name and sanitized name in document

**getUserById():**
- Change parameter from `id` (UID) to `name`
- Sanitize the name parameter
- Use sanitized name to fetch document

**updateUser():**
- Prevent name updates (return error if name field is in updates)
- Allow other field updates (email, isActive, role)
- Continue using sanitized name as document ID

**deleteUser():**
- Accept name parameter instead of UID
- Sanitize name and use for document deletion
- Delete from both Firebase Auth (using UID from document) and Firestore

### 5. Authentication Middleware Updates

**Location:** `server/middleware/auth.middleware.js`

**Changes:**
- Keep Firebase Auth token verification (uses UID)
- After verifying token, fetch user document using UID field query
- Add helper method `getUserByUid(uid)` to query users collection where `uid == {uid}`
- Attach full user object to `req.user`

**New Flow:**
1. Verify Firebase token → get UID
2. Query Firestore: `users` collection where `uid == {UID}`
3. Attach user document to request

### 6. API Route Updates

**Location:** `server/routes/user.routes.js`

**Changes:**
- Update route parameters from `:id` to `:name`
- Routes will accept names instead of UIDs
- Example: `GET /api/users/:name` instead of `GET /api/users/:id`

### 7. Client Service Updates

**Location:** `client/src/services/user.service.js`

**Changes:**
- Update API calls to use names instead of UIDs
- `getUserById(name)` → `getUserByName(name)`
- Update delete and update methods to use names

### 8. Client Component Updates

**Affected Components:**
- `UserManagement.jsx` - Update user list to use names for operations
- `AddWorker.jsx` - Add name uniqueness validation feedback
- Any component that references user IDs

**Changes:**
- Replace UID references with name references
- Update click handlers and API calls to use names
- Display appropriate error messages for duplicate names

## Data Models

### User Document (New Structure)

```javascript
{
  // Document ID: sanitized-name (e.g., "sam-kumar")
  uid: "1GbYdbngZ5fe7QqeGukKlLk3BsV2",
  email: "sam@gmail.com",
  name: "Sam Kumar",
  sanitizedName: "sam-kumar",
  role: "worker",
  isActive: true,
  createdBy: "admin-uid",
  createdAt: "2025-11-08T12:34:24.790Z",
  lastLogin: "2025-11-09T10:25:33.251Z",
  updatedAt: "2025-11-09T10:25:33.251Z"
}
```

## Error Handling

### Name Conflict Errors
- **Scenario:** User tries to create account with name that already exists
- **Response:** HTTP 409 Conflict
- **Message:** "This name is already taken. Please choose a different name."

### Invalid Name Format
- **Scenario:** Name contains only special characters or is too short
- **Response:** HTTP 400 Bad Request
- **Message:** "Name must be at least 2 characters and contain valid characters."

### Name Update Attempts
- **Scenario:** User tries to update their name after creation
- **Response:** HTTP 400 Bad Request
- **Message:** "User names cannot be changed after account creation."

### Authentication Lookup Failures
- **Scenario:** Auth middleware cannot find user by UID
- **Response:** HTTP 401 Unauthorized
- **Message:** "User account not found."

## Migration Strategy

### Migration Script

**Location:** `server/migrations/migrate-users-to-names.js`

**Process:**
1. Fetch all existing user documents from Firestore
2. For each user:
   - Generate sanitized name from existing name field
   - Check if sanitized name already exists
   - If conflict, append number suffix (e.g., "sam-kumar-2")
   - Create new document with sanitized name as ID
   - Copy all fields from old document
   - Add `sanitizedName` field
   - Verify new document was created successfully
3. After all users migrated, create backup of old documents
4. Delete old UID-based documents
5. Log all operations to migration log file

**Rollback Plan:**
- Keep backup of old documents for 30 days
- Provide rollback script to restore UID-based structure if needed

**Execution:**
```bash
node server/migrations/migrate-users-to-names.js
```

### Migration Validation

**Checks:**
- All users have unique sanitized names
- All user data transferred correctly
- No data loss during migration
- All UIDs preserved in documents
- Authentication still works after migration

## Testing Strategy

### Unit Tests
- Name sanitization utility tests
  - Test various name formats
  - Test special character handling
  - Test uniqueness validation
- User model validation tests
  - Test new schema validation
  - Test name immutability

### Integration Tests
- User creation with name-based storage
  - Create user and verify document ID matches sanitized name
  - Test duplicate name rejection
  - Test name format validation
- User retrieval by name
  - Fetch user by name and verify data
  - Test non-existent name handling
- Authentication flow
  - Verify token → UID → user document lookup works
  - Test with multiple users

### Migration Tests
- Test migration script on sample data
  - Create test users with various name formats
  - Run migration
  - Verify all users migrated correctly
  - Test authentication after migration

### Manual Testing Checklist
1. Create new worker with unique name ✓
2. Attempt to create worker with duplicate name (should fail) ✓
3. Login as worker and verify authentication works ✓
4. Update worker details (except name) ✓
5. Attempt to update worker name (should fail) ✓
6. Delete worker by name ✓
7. Run migration script on existing data ✓
8. Verify all existing users can still login ✓

## Implementation Notes

### Backward Compatibility
- Firebase UID remains in document for authentication
- Auth middleware continues to use Firebase tokens
- No changes to Firebase Authentication service
- Only Firestore document structure changes

### Performance Considerations
- Name-based lookups are direct document reads (fast)
- UID-based lookups require query (slightly slower but cached)
- Add composite index on `uid` field for auth middleware queries
- Consider caching user documents in memory for frequently accessed users

### Security Considerations
- Names are visible in URLs (e.g., `/api/users/sam-kumar`)
- This is acceptable as names are not sensitive information
- Firebase Auth tokens still required for all operations
- Role-based access control remains unchanged

## Firestore Indexes Required

```javascript
// Composite index for UID lookups (auth middleware)
{
  collectionGroup: 'users',
  fields: [
    { fieldPath: 'uid', order: 'ASCENDING' }
  ]
}

// Existing indexes remain unchanged
{
  collectionGroup: 'users',
  fields: [
    { fieldPath: 'role', order: 'ASCENDING' },
    { fieldPath: 'createdAt', order: 'DESCENDING' }
  ]
}
```

## Deployment Plan

1. **Phase 1: Code Updates**
   - Deploy name sanitization utility
   - Update user model with new schema
   - Update controllers and services
   - Deploy to staging environment

2. **Phase 2: Testing**
   - Run integration tests on staging
   - Test new user creation
   - Test authentication flow
   - Verify all operations work correctly

3. **Phase 3: Migration**
   - Backup production database
   - Run migration script on production
   - Verify migration success
   - Monitor for errors

4. **Phase 4: Client Updates**
   - Deploy updated client code
   - Update API calls to use names
   - Test end-to-end flows
   - Monitor user feedback

5. **Phase 5: Cleanup**
   - Remove old UID-based document references
   - Update documentation
   - Archive migration scripts
