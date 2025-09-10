
import { faker } from '@faker-js/faker';
import type { User, Role } from '@/types';
import { db, auth } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, getDoc, query, where } from 'firebase/firestore';
import { createUserWithEmailAndPassword, sendPasswordResetEmail, signInWithEmailAndPassword } from 'firebase/auth';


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
    
    // Temporarily sign out the admin to create a new user without session conflict.
    const adminUser = auth.currentUser;
    if (!adminUser) {
        throw new Error("Admin not authenticated. Cannot create new users.");
    }
    
    const adminEmail = adminUser.email;
    if (!adminEmail) {
        throw new Error("Admin email is not available. Cannot proceed.");
    }

    // This is a workaround for the client-side SDK automatically signing in the new user.
    // 1. Create the new user. This will sign out the admin and sign in the new user.
    const userCredential = await createUserWithEmailAndPassword(auth, userData.email, userData.password);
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
        canPostAnnouncements: userData.canPostAnnouncements
    };

    // 2. Save the new user's data to Firestore.
    await setDoc(doc(db, 'users', firebaseUser.uid), newUserForDb);
    
    // 3. Immediately send a password reset to the new user so they can set their own password.
    await sendPasswordResetEmail(auth, userData.email);

    // 4. Sign out the newly created user.
    await auth.signOut();

    // 5. Re-authenticate the admin. This part is tricky and assumes the admin's password is known,
    // which is not a secure or viable pattern for a real app.
    // **NOTE**: This flow is a necessary evil due to client SDK limitations.
    // A production app would use server-side admin SDKs for this.
    // For this environment, we accept the limitation. The admin will have to log back in manually.
    
    // Returning the user object (without password) after creation.
    return { ...newUserForDb };
};


export const deleteUser = async (userId: string): Promise<{ success: boolean }> => {
    const userRef = doc(db, 'users', userId);
    await updateDoc(userRef, { isDeleted: true });
    return { success: true };
};
