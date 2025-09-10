'use server';

import * as admin from 'firebase-admin';
import { db } from './firebase'; // Use client-side db for Firestore operations

// --- Firebase Admin SDK Initialization ---
if (!admin.apps.length) {
  try {
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    if (!serviceAccountKey) {
      throw new Error('FIREBASE_SERVICE_ACCOUNT_KEY environment variable is not set.');
    }
    
    const serviceAccount = JSON.parse(serviceAccountKey);

    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount)
    });
  } catch (error: any) {
    console.error('Firebase Admin SDK initialization error:', error.message);
    throw new Error('Could not initialize Firebase services on the server.');
  }
}

/**
 * Permanently deletes a user from Firestore and Firebase Authentication.
 * @param userId The ID of the user to delete.
 */
export const deleteUserCompletely = async (userId: string): Promise<{ success: boolean }> => {
  if (!userId) {
    throw new Error('User ID must be provided to delete a user.');
  }

  try {
    const auth = admin.auth();
    const db = admin.firestore();

    // Delete from Firestore
    await db.collection('users').doc(userId).delete();

    // Delete from Firebase Authentication
    await auth.deleteUser(userId);

    return { success: true };
  } catch (error: any) {
    console.error(`Failed to permanently delete user ${userId}:`, error);
    throw new Error('Failed to delete the user.');
  }
};
