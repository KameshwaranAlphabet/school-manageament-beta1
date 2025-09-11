
'use server';

import * as admin from 'firebase-admin';
import type { Role, User } from '@/types';

// Function to safely initialize and get the admin app
function getAdminApp() {
  const ADMIN_APP_NAME = 'firebase-admin-app-for-server-actions';
  const existingApp = admin.apps.find(app => app?.name === ADMIN_APP_NAME);
  if (existingApp) {
    return existingApp;
  }

  try {
    return admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: (process.env.FIREBASE_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
      }),
    }, ADMIN_APP_NAME);
  } catch (error: any) {
    if (error.code === 'auth/invalid-credential') {
        console.error('Firebase admin initialization error: Invalid credentials. Check your FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY environment variables.');
    } else {
        console.error('Firebase admin initialization error', error);
    }
    // Return null or re-throw if you want to handle the error higher up
    return null;
  }
}


/**
 * Creates a new user using the Firebase Admin SDK.
 * This function is safe to call from Server Actions and does not affect the
 * currently logged-in user's session.
 */
export async function createNewUser(
  name: string,
  email: string,
  pass: string,
  role: Role,
  details?: any
): Promise<User> {
  const adminApp = getAdminApp();
  if (!adminApp) {
    throw new Error('Firebase Admin SDK not initialized.');
  }

  const auth = admin.auth(adminApp);
  const db = admin.firestore(adminApp);

  if (!name) throw new Error('Name is required.');
  if (!email) throw new Error('Email is required.');
  if (!pass || pass.length < 6)
    throw new Error('Password must be at least 6 characters.');

  try {
    const userRecord = await auth.createUser({
      email,
      password: pass,
      displayName: name,
      emailVerified: true, // You might want to set this based on your flow
    });

    const newUser: User = {
      id: userRecord.uid,
      name,
      email,
      role,
      avatarUrl: '', // Or a default avatar
      lastSeen: new Date(),
      isDeleted: false,
      ...details,
    };

    // Save the user profile to Firestore
    await db.collection('users').doc(userRecord.uid).set(newUser);

    return newUser;
  } catch (error: any) {
    console.error('Error creating new user:', error);
    if (error.code === 'auth/email-already-exists') {
      throw new Error('An account with this email address already exists.');
    }
    throw new Error(error.message || 'An unknown error occurred during user creation.');
  }
}

