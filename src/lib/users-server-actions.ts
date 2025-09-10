
'use server';

import * as admin from 'firebase-admin';
import { db } from './firebase';
import { doc, setDoc, deleteDoc } from 'firebase/firestore';
import type { User } from '@/types';

function initializeFirebaseAdmin() {
  try {
    if (!admin.apps.length) {
      const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
      if (!serviceAccountKey) {
        throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.');
      }
      
      const parsedKey = JSON.parse(serviceAccountKey);

      admin.initializeApp({
        credential: admin.credential.cert(parsedKey),
      });
    }
    return admin.auth();
  } catch (error: any) {
    console.error('Firebase Admin SDK initialization error:', error.message);
    throw new Error('Could not initialize Firebase services on the server.');
  }
}

export async function createStaffUser(userData: Omit<User, 'id'>) {
    const auth = initializeFirebaseAdmin();
    const { email, password, name, role, canPostAnnouncements, details } = userData;

    if(!password) {
        throw new Error("Password is required to create a user.");
    }

    // Create user in Firebase Authentication
    const userRecord = await auth.createUser({
        email,
        password,
        displayName: name,
        disabled: false,
    });

    // Create user profile in Firestore
    const userRef = doc(db, 'users', userRecord.uid);
    const newUser: Omit<User, 'password'> = {
        id: userRecord.uid,
        name,
        email,
        role,
        avatarUrl: '',
        lastSeen: new Date(),
        canPostAnnouncements: canPostAnnouncements || false,
        details,
    };
    await setDoc(userRef, newUser);

    return { success: true, uid: userRecord.uid };
}


export async function deleteUserCompletely(uid: string) {
  const auth = initializeFirebaseAdmin();

  // Delete from Firebase Authentication
  await auth.deleteUser(uid);

  // Delete from Firestore
  const userRef = doc(db, 'users', uid);
  await deleteDoc(userRef);

  return { success: true };
}
