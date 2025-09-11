
"use server";

import * as admin from 'firebase-admin';
import type { User, Role } from '@/types';

// Helper function to initialize Firebase Admin SDK safely.
const initializeAdminApp = () => {
  const serviceAccount = process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!serviceAccount) {
    // This will now throw a clear error if the service account is missing,
    // as it's a critical part of the server-side functionality.
    throw new Error('FATAL: Missing FIREBASE_SERVICE_ACCOUNT environment variable. Cannot perform admin tasks.');
  }

  // Use a unique name for the admin app to avoid conflicts.
  const appName = 'firebase-admin';
  
  // Check if the app is already initialized.
  const existingApp = admin.apps.find(app => app?.name === appName);
  if (existingApp) {
    return existingApp;
  }

  // Initialize the admin app if it doesn't exist.
  try {
    return admin.initializeApp({
      credential: admin.credential.cert(JSON.parse(serviceAccount)),
    }, appName);
  } catch (error: any) {
      console.error('FATAL: Failed to parse FIREBASE_SERVICE_ACCOUNT or initialize admin app.', error);
      // Re-throw to make it clear that initialization failed.
      throw new Error('Server configuration error: Could not initialize Firebase Admin SDK.');
  }
};


interface CreateNewUserArgs {
    name: string;
    email: string;
    password?: string;
    role: Role;
    details: any;
}

export async function createNewUser(args: CreateNewUserArgs): Promise<{ success: boolean, error?: string }> {
    const { name, email, password, role, details } = args;

    if (!password) {
        return { success: false, error: "Password is required for new user creation." };
    }

    try {
        // Initialize the admin app. This will either get the existing one or create a new one.
        const adminApp = initializeAdminApp();
        const auth = adminApp.auth();
        const db = adminApp.firestore();

        // 1. Create user in Firebase Authentication
        const userRecord = await auth.createUser({
            email,
            password,
            displayName: name,
        });

        // 2. Create user profile in Firestore
        const newUser: Omit<User, 'id'> = {
            name,
            email,
            role,
            avatarUrl: '',
            lastSeen: new Date(),
            isDeleted: false,
            ...details,
        };

        await db.collection('users').doc(userRecord.uid).set(newUser);
        
        return { success: true };

    } catch (error: any) {
        console.error("Error creating new user:", error);
        
        // Provide a more user-friendly error message
        if (error.code === 'auth/email-already-exists') {
            return { success: false, error: 'An account with this email address already exists.' };
        }
        if (error.code === 'auth/invalid-password') {
             return { success: false, error: 'Password must be at least 6 characters long.' };
        }

        return { success: false, error: error.message || 'An unknown error occurred during user creation.' };
    }
}
