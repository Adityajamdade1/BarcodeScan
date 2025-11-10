import { getFirestore } from '../config/firebase.config.js';

/**
 * Firestore helper service
 */
class FirebaseService {
  constructor() {
    this.db = null;
  }

  /**
   * Initialize Firestore connection
   */
  initialize() {
    if (!this.db) {
      this.db = getFirestore();
    }
    return this.db;
  }

  /**
   * Get a document by ID
   * @param {string} collection - Collection name
   * @param {string} docId - Document ID
   * @returns {Promise<Object|null>} Document data or null
   */
  async getDocument(collection, docId) {
    try {
      const db = this.initialize();
      const docRef = db.collection(collection).doc(docId);
      const doc = await docRef.get();
      
      if (!doc.exists) {
        return null;
      }
      
      return { id: doc.id, ...doc.data() };
    } catch (error) {
      console.error(`Error getting document from ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Get all documents from a collection
   * @param {string} collection - Collection name
   * @param {Object} filters - Optional filters
   * @returns {Promise<Array>} Array of documents
   */
  async getDocuments(collection, filters = {}) {
    try {
      const db = this.initialize();
      let query = db.collection(collection);

      // Apply filters
      if (filters.where) {
        filters.where.forEach(([field, operator, value]) => {
          query = query.where(field, operator, value);
        });
      }

      if (filters.orderBy) {
        const [field, direction = 'asc'] = filters.orderBy;
        query = query.orderBy(field, direction);
      }

      if (filters.limit) {
        query = query.limit(filters.limit);
      }

      const snapshot = await query.get();
      
      if (snapshot.empty) {
        return [];
      }

      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Error getting documents from ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Create a new document
   * @param {string} collection - Collection name
   * @param {Object} data - Document data
   * @param {string} docId - Optional document ID
   * @returns {Promise<Object>} Created document with ID
   */
  async createDocument(collection, data, docId = null) {
    try {
      const db = this.initialize();
      const timestamp = new Date().toISOString();
      const documentData = {
        ...data,
        createdAt: timestamp,
        updatedAt: timestamp
      };

      let docRef;
      if (docId) {
        docRef = db.collection(collection).doc(docId);
        await docRef.set(documentData);
      } else {
        docRef = await db.collection(collection).add(documentData);
      }

      return { id: docRef.id, ...documentData };
    } catch (error) {
      console.error(`Error creating document in ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Update a document
   * @param {string} collection - Collection name
   * @param {string} docId - Document ID
   * @param {Object} data - Data to update
   * @returns {Promise<Object>} Updated document
   */
  async updateDocument(collection, docId, data) {
    try {
      const db = this.initialize();
      const docRef = db.collection(collection).doc(docId);
      
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString()
      };

      await docRef.update(updateData);
      
      const updatedDoc = await docRef.get();
      return { id: updatedDoc.id, ...updatedDoc.data() };
    } catch (error) {
      console.error(`Error updating document in ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Delete a document
   * @param {string} collection - Collection name
   * @param {string} docId - Document ID
   * @returns {Promise<boolean>} Success status
   */
  async deleteDocument(collection, docId) {
    try {
      const db = this.initialize();
      await db.collection(collection).doc(docId).delete();
      return true;
    } catch (error) {
      console.error(`Error deleting document from ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Check if document exists
   * @param {string} collection - Collection name
   * @param {string} docId - Document ID
   * @returns {Promise<boolean>} Exists status
   */
  async documentExists(collection, docId) {
    try {
      const db = this.initialize();
      const doc = await db.collection(collection).doc(docId).get();
      return doc.exists;
    } catch (error) {
      console.error(`Error checking document existence in ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Query documents with custom conditions
   * @param {string} collection - Collection name
   * @param {Array} conditions - Array of [field, operator, value]
   * @returns {Promise<Array>} Array of matching documents
   */
  async queryDocuments(collection, conditions) {
    try {
      const db = this.initialize();
      let query = db.collection(collection);

      conditions.forEach(([field, operator, value]) => {
        query = query.where(field, operator, value);
      });

      const snapshot = await query.get();
      
      if (snapshot.empty) {
        return [];
      }

      return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    } catch (error) {
      console.error(`Error querying documents from ${collection}:`, error);
      throw error;
    }
  }

  /**
   * Batch write operations
   * @param {Array} operations - Array of {type, collection, docId, data}
   * @returns {Promise<boolean>} Success status
   */
  async batchWrite(operations) {
    try {
      const db = this.initialize();
      const batch = db.batch();

      operations.forEach(({ type, collection, docId, data }) => {
        const docRef = db.collection(collection).doc(docId);
        
        switch (type) {
          case 'set':
            batch.set(docRef, data);
            break;
          case 'update':
            batch.update(docRef, data);
            break;
          case 'delete':
            batch.delete(docRef);
            break;
          default:
            throw new Error(`Unknown batch operation type: ${type}`);
        }
      });

      await batch.commit();
      return true;
    } catch (error) {
      console.error('Error in batch write:', error);
      throw error;
    }
  }
}

// Export singleton instance
const firebaseService = new FirebaseService();
export default firebaseService;
