
import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';
import { db, auth } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';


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

export const addUser = async (userData: Omit<User, 'id'>): Promise<User> => {
    if (!userData.password) {
        throw new Error('Password is required to create a new user.');
    }
    
    // This is a temporary auth instance to create the user without signing in.
    // NOTE: This approach is not ideal for production as it requires a separate app instance.
    // A server-side admin SDK would be the standard way to handle this.
    // However, given the environment constraints, this is a client-side workaround.
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
    const firebaseUser = userCredential.user;

    const newUser: User = {
        ...userData,
        id: firebaseUser.uid,
        lastSeen: new Date(),
        isDeleted: false,
    };
    
    delete newUser.password; // Don't save password to Firestore

    await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
    return newUser;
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
