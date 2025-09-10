
import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';
import { db, auth } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { createUserWithEmailAndPassword } from 'firebase/auth';


export const getUsers = async (currentUser?: User | null): Promise<User[]> => {
    const usersCol = collection(db, 'users');
    const q = query(usersCol, where("isDeleted", "!=", true));
    const userSnapshot = await getDocs(q);
    const userList = userSnapshot.docs.map(doc => {
        const data = doc.data();
        return { 
            ...data,
            id: doc.id,
            lastSeen: data.lastSeen?.toDate(),
        } as User;
    });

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
    if (!user.password) {
        throw new Error("A password must be provided to create a new user.");
    }
    
    throw new Error("addUser function is deprecated. User creation is handled in the component forms.");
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
