'use server';

import * as admin from 'firebase-admin';
import { getApps } from 'firebase-admin/app';
import type { Role, User } from '@/types';
import { db } from './firebase'; // This is the client-side db, fine for firestore actions
import { setDoc, doc } from 'firebase/firestore';

// Initialize Firebase Admin SDK
if (!getApps().length) {
  try {
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
      }),
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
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
  if (!name) throw new Error('Name is required.');
  if (!email) throw new Error('Email is required.');
  if (!pass || pass.length < 6)
    throw new Error('Password must be at least 6 characters.');

  try {
    const auth = admin.auth();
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
    await setDoc(doc(db, 'users', userRecord.uid), newUser);

    return newUser;
  } catch (error: any) {
    console.error('Error creating new user:', error);
    if (error.code === 'auth/email-already-exists') {
      throw new Error('An account with this email address already exists.');
    }
    throw new Error(error.message || 'An unknown error occurred during user creation.');
  }
}
