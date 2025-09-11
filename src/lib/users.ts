

import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';
import { db, auth, app as mainApp } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { initializeApp, deleteApp, type FirebaseApp } from 'firebase/app';
import { firebaseConfig } from './firebase-config';


// Function to initialize a temporary, secondary Firebase app
export const initializeSecondaryApp = (): FirebaseApp => {
    const appName = `secondary-app-${Date.now()}`;
    return initializeApp(firebaseConfig, appName);
};

// Function to delete the secondary app
export const deleteSecondaryApp = (app: FirebaseApp): Promise<void> => {
    return deleteApp(app);
};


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

export const deleteUser = async (userId: string): Promise<{ success: boolean }> => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { isDeleted: true });
    return { success: true };
};
