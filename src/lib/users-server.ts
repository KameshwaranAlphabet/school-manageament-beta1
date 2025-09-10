
import type { User } from '@/types';
import { cookies } from 'next/headers';
import { db } from './firebase';
import { doc, getDoc } from 'firebase/firestore';

/**
 * Retrieves the current user from server-side context (cookies).
 * This is a simplified simulation and does not involve real session validation.
 * In a real app, this would involve decrypting a session cookie or validating a token.
 */
export const getCurrentUser = async (): Promise<User | null> => {
  try {
    const cookieStore = cookies();
    const userCookie = cookieStore.get('user');

    if (!userCookie || !userCookie.value) {
      return null;
    }
    
    // The cookie value is a JSON string, so we need to parse it.
    const parsedUserCookie: User = JSON.parse(userCookie.value);

    // Re-fetch from Firestore to ensure the user data is fresh and valid
    const userRef = doc(db, 'users', parsedUserCookie.id);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
        console.error(`User with ID ${parsedUserCookie.id} from cookie not found in Firestore.`);
        return null;
    }

    const userData = userDoc.data();
    // Reconstruct the user object from the definitive source: Firestore.
    const freshUser: User = {
        id: userDoc.id,
        name: userData.name,
        email: userData.email,
        role: userData.role,
        avatarUrl: userData.avatarUrl,
        studentId: userData.studentId,
        classIds: userData.classIds,
        canPostAnnouncements: userData.canPostAnnouncements,
        details: userData.details,
        lastSeen: userData.lastSeen?.toDate(),
    };

    return Promise.resolve(freshUser);

  } catch (error) {
    // If cookie parsing fails or any other error occurs
    console.error("Failed to get current user from server context:", error);
    return Promise.resolve(null);
  }
};
