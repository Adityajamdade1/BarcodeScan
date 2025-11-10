import { initializeFirebase, getAuth, getFirestore } from './config/firebase.config.js';
import dotenv from 'dotenv';

dotenv.config();

async function fixMissingUser(email) {
  console.log(`=== Fixing Missing User: ${email} ===\n`);

  try {
    // Initialize Firebase
    initializeFirebase();
    const auth = getAuth();
    const db = getFirestore();

    // Get user from Auth
    console.log('1. Looking up user in Firebase Auth...');
    const userRecord = await auth.getUserByEmail(email);
    console.log(`✓ Found user: ${userRecord.email} (UID: ${userRecord.uid})\n`);

    // Check if Firestore document exists
    console.log('2. Checking Firestore document...');
    const userDoc = await db.collection('users').doc(userRecord.uid).get();
    
    if (userDoc.exists) {
      console.log('✓ User document already exists in Firestore');
      console.log('   This user should be able to login.');
      process.exit(0);
    }

    console.log('✗ User document NOT found in Firestore\n');

    // Create Firestore document
    console.log('3. Creating Firestore document...');
    const userData = {
      email: userRecord.email,
      name: userRecord.displayName || email.split('@')[0], // Use display name or email prefix
      role: 'admin', // Default to admin, change if needed
      isActive: true,
      createdAt: new Date().toISOString(),
      lastLogin: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await db.collection('users').doc(userRecord.uid).set(userData);
    console.log('✓ Firestore document created successfully!\n');

    console.log('User Details:');
    console.log(`   Email: ${userData.email}`);
    console.log(`   Name: ${userData.name}`);
    console.log(`   Role: ${userData.role}`);
    console.log(`   UID: ${userRecord.uid}`);
    console.log(`   Active: ${userData.isActive}`);

    console.log('\n✓ User can now login successfully!');
    process.exit(0);
  } catch (error) {
    console.error('✗ Error:', error.message);
    if (error.code === 'auth/user-not-found') {
      console.error(`   User ${email} does not exist in Firebase Auth`);
      console.error('   Please register this user first');
    }
    process.exit(1);
  }
}

// Get email from command line argument
const email = process.argv[2];

if (!email) {
  console.error('Usage: node fix-missing-user.js <email>');
  console.error('Example: node fix-missing-user.js sam@gmail.com');
  process.exit(1);
}

fixMissingUser(email);
