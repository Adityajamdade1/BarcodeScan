import { initializeFirebase, getAuth, getFirestore } from './config/firebase.config.js';
import dotenv from 'dotenv';

dotenv.config();

async function testFirebase() {
  console.log('=== Firebase Connection Test ===\n');

  try {
    // Initialize Firebase
    console.log('1. Initializing Firebase Admin...');
    initializeFirebase();
    console.log('✓ Firebase Admin initialized successfully\n');

    // Test Auth
    console.log('2. Testing Firebase Auth...');
    const auth = getAuth();
    const users = await auth.listUsers(10);
    console.log(`✓ Firebase Auth working. Found ${users.users.length} users:`);
    users.users.forEach(user => {
      console.log(`   - ${user.email} (UID: ${user.uid})`);
    });
    console.log('');

    // Test Firestore
    console.log('3. Testing Firestore...');
    const db = getFirestore();
    const usersCollection = await db.collection('users').get();
    console.log(`✓ Firestore working. Found ${usersCollection.size} user documents:`);
    usersCollection.forEach(doc => {
      const data = doc.data();
      console.log(`   - ${data.email} (UID: ${doc.id}, Role: ${data.role}, Active: ${data.isActive})`);
    });
    console.log('');

    // Check for mismatches
    console.log('4. Checking for Auth/Firestore mismatches...');
    const authUIDs = users.users.map(u => u.uid);
    const firestoreUIDs = usersCollection.docs.map(d => d.id);
    
    const inAuthNotFirestore = authUIDs.filter(uid => !firestoreUIDs.includes(uid));
    const inFirestoreNotAuth = firestoreUIDs.filter(uid => !authUIDs.includes(uid));
    
    if (inAuthNotFirestore.length > 0) {
      console.log('⚠️  Users in Auth but NOT in Firestore:');
      for (const uid of inAuthNotFirestore) {
        const user = users.users.find(u => u.uid === uid);
        console.log(`   - ${user.email} (UID: ${uid})`);
        console.log('     → This user will NOT be able to login!');
      }
    }
    
    if (inFirestoreNotAuth.length > 0) {
      console.log('⚠️  Users in Firestore but NOT in Auth:');
      inFirestoreNotAuth.forEach(uid => {
        console.log(`   - UID: ${uid}`);
      });
    }
    
    if (inAuthNotFirestore.length === 0 && inFirestoreNotAuth.length === 0) {
      console.log('✓ All users are properly synced between Auth and Firestore');
    }
    
    console.log('\n=== Test Complete ===');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
}

testFirebase();
