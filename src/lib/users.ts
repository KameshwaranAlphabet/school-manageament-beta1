

import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';
import { db, auth } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { initializeApp, deleteApp } from 'firebase/app';
import { getAuth, createUserWithEmailAndPassword, sendPasswordResetEmail } from 'firebase/auth';
import { firebaseConfig } from './firebase-config';


export const getUsers = async (currentUser?: User | null): Promise<User[]> => {
    const usersCol = collection(db, 'users');
    // Query for non-deleted users only
    const q = query(usersCol, where("isDeleted", "!=", true));
    const userSnapshot = await getDocs(q);

    const userList = userSnapshot.docs
        .map(doc => {
            const data = doc.data();
            return {
                ...data,
                id: doc.id,
                lastSeen: data.lastSeen?.toDate(),
            } as User;
        });

    const adminRoles: Role[] = ['admin', 'indent-admin'];

    if (currentUser && !adminRoles.includes(currentUser.role)) {
        const self = userList.find(u => u.id === currentUser.id);
        return self ? [self] : [];
    }

    return userList;
};

export const getUserById = async (id: string): Promise<User | null> => {
    const userRef = doc(db, 'users', id);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists()) {
        return null;
    }
    const data = userDoc.data();
    return { 
        ...data,
        id: userDoc.id,
        lastSeen: data.lastSeen?.toDate(),
    } as User;
}

export const updateUser = async (updatedUser: User): Promise<User> => {
    const userRef = doc(db, 'users', updatedUser.id);
    const { password, ...userDataToSave } = updatedUser;
    await updateDoc(userRef, { ...userDataToSave });
    return updatedUser;
};

export const addUser = async (userData: Omit<User, 'id'>): Promise<User> => {
    if (!userData.password) {
        throw new Error("Password is required to create a user.");
    }

    // Create a temporary, secondary Firebase app instance to create users
    // without affecting the admin's login state.
    const tempAppName = `auth-worker-${Date.now()}`;
    const tempApp = initializeApp(firebaseConfig, tempAppName);
    const tempAuth = getAuth(tempApp);
    
    try {
        const userCredential = await createUserWithEmailAndPassword(tempAuth, userData.email, userData.password);
        const firebaseUser = userCredential.user;

        const newUserForDb: Omit<User, 'password'> = {
            id: firebaseUser.uid,
            name: userData.name,
            email: userData.email,
            role: userData.role,
            avatarUrl: '',
            lastSeen: new Date(),
            isDeleted: false,
            details: userData.details,
            studentId: userData.studentId,
            canPostAnnouncements: userData.canPostAnnouncements,
        };

        await setDoc(doc(db, 'users', firebaseUser.uid), newUserForDb);
        
        // Optionally send a password reset so the user can set their own password
        await sendPasswordResetEmail(auth, userData.email);

        return { ...newUserForDb };
        
    } catch (error) {
        console.error("Error creating user in temporary auth instance:", error);
        // Forward the error to be handled by the UI
        throw error;
    } finally {
        // Clean up the temporary app instance
        await deleteApp(tempApp);
    }
};


export const deleteUser = async (userId: string): Promise<{ success: boolean }> => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { isDeleted: true });
    return { success: true };
};
