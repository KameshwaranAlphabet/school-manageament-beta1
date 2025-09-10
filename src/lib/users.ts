
import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';
import { db, auth } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';


export const getUsers = async (currentUser?: User | null): Promise<User[]> => {
    const usersCol = collection(db, 'users');
    // Firestore queries for "not equal" (!=) don't work as expected for fields that might not exist.
    // The correct way is to query for documents where `isDeleted` is explicitly `false`.
    // We will assume documents without `isDeleted` are not deleted.
    // The client-side filtering will handle this logic correctly.
    const userSnapshot = await getDocs(usersCol);

    const userList = userSnapshot.docs
        .map(doc => {
            const data = doc.data();
            return {
                ...data,
                id: doc.id,
                lastSeen: data.lastSeen?.toDate(),
            } as User;
        })
        .filter(user => user.isDeleted !== true); // Filter out deleted users on the client

    // If the user is not an admin, we should only return their own data for security.
    if (currentUser && currentUser.role !== 'admin') {
        const self = userList.find(u => u.id === currentUser.id);
        return self ? [self] : [];
    }

    return userList;
};

export const getUserById = async (id: string): Promise<User | null> => {
    const userRef = doc(db, 'users', id);
    const userDoc = await getDoc(userRef);

    if (!userDoc.exists() || userDoc.data().isDeleted) {
        return null;
    }
    const data = userDoc.data();
    return { 
        ...data,
        id: userDoc.id,
        lastSeen: data.lastSeen?.toDate(),
    } as User;
}

export const addUser = async (user: Omit<User, 'id'>): Promise<User> => {
    // This function is deprecated. User creation should be handled by the register function in AuthProvider.
    // This is to avoid creating a user in Firestore without a corresponding Auth user.
    throw new Error("addUser function is deprecated. Please use the register function from useAuth.");
};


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


