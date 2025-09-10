

"use client";

import type { ReactNode } from "react";
import React, { createContext, useState, useEffect, useCallback } from "react";
import { useRouter, usePathname } from "next/navigation";
import type { User, Role } from "@/types";
import { updateUser as updateUserInDb } from "@/lib/users";
import { auth, db } from "@/lib/firebase";
import { signInWithEmailAndPassword, onAuthStateChanged, signOut, createUserWithEmailAndPassword } from "firebase/auth";
import { doc, getDoc, updateDoc, setDoc } from "firebase/firestore";


interface AuthContextType {
  user: User | null;
  login: (email: string, pass: string) => Promise<void>;
  register: (name: string, email: string, pass: string, role: Role) => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => Promise<void>;
  loading: boolean;
}

export const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        // User is signed in, fetch profile from Firestore
        const userDocRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const userWithDate = {
              ...userData,
              lastSeen: userData.lastSeen?.toDate(),
          } as User;
          setUser(userWithDate);
          localStorage.setItem("user", JSON.stringify(userWithDate));

          // Update lastSeen in background
          if (user) {
            const userRef = doc(db, "users", user.id);
            await updateDoc(userRef, { lastSeen: new Date() });
          }

        } else {
          // This is a fallback/recovery mechanism. If a user exists in Auth but not Firestore,
          // create a basic profile for them. This might happen if the initial DB write fails.
          console.warn("User profile not found in database for UID:", firebaseUser.uid, "Creating a fallback profile.");
          const fallbackUser: User = {
            id: firebaseUser.uid,
            email: firebaseUser.email || 'unknown@alphabet.school',
            name: firebaseUser.displayName || 'Unnamed User',
            role: 'student', // Default role
            isDeleted: false,
            lastSeen: new Date(),
          };
          await setDoc(userDocRef, fallbackUser);
          setUser(fallbackUser);
          localStorage.setItem("user", JSON.stringify(fallbackUser));
        }
      } else {
        // User is signed out
        setUser(null);
        localStorage.removeItem("user");
      }
      setLoading(false);
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const login = useCallback(
    async (email: string, pass: string) => {
      if (!email) {
        throw new Error("Email is required.");
      }
      if (!pass) {
        throw new Error("Password is required.");
      }
      try {
        const userCredential = await signInWithEmailAndPassword(auth, email, pass);
        const firebaseUser = userCredential.user;

        const userRef = doc(db, "users", firebaseUser.uid);
        const userDoc = await getDoc(userRef);

        if (userDoc.exists()) {
            await updateDoc(userRef, { lastSeen: new Date() });
            router.push("/auth-success");
        } else {
             throw new Error("User profile not found in database.");
        }

      } catch (error: any) {
        if (error.code === 'auth/user-not-found' || error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            throw new Error("Invalid email or password.");
        }
        console.error("Firebase Auth Error:", error);
        throw new Error("An authentication error occurred. Please try again.");
      }
    },
    [router]
  );
  
  const register = useCallback(
    async (name: string, email: string, pass: string, role: Role) => {
      if (!name) throw new Error("Name is required.");
      if (!email) throw new Error("Email is required.");
      if (!pass || pass.length < 6) throw new Error("Password must be at least 6 characters.");
      
      try {
          const userCredential = await createUserWithEmailAndPassword(auth, email, pass);
          const firebaseUser = userCredential.user;

          const newUser: Omit<User, 'password'> = {
              id: firebaseUser.uid,
              name,
              email,
              role,
              avatarUrl: '',
              lastSeen: new Date(),
              isDeleted: false,
          };

          const [firstName, ...lastNameParts] = name.split(' ');
          const lastName = lastNameParts.join(' ');

          if (role === 'student') {
            newUser.details = { studentDetails: { studentId: '', firstName, lastName, studentEmail: email } };
          } else if (role === 'staff' || role === 'admin') {
            newUser.details = { staffDetails: { employeeId: '', firstName, lastName, emailID: email, mobileNumber: '', staffGroup: role === 'admin' ? 'Admin Staff' : 'Teacher' }};
          } else if (role === 'parent') {
             newUser.details = { parentDetails: { firstName, lastName, email } };
          }
          
          await setDoc(doc(db, 'users', firebaseUser.uid), newUser);
          
          // onAuthStateChanged will handle setting the user state, but we can optimistically set it here
          // This isn't strictly necessary but can make the UI feel faster.
          const userWithDate = {
              ...newUser,
              lastSeen: newUser.lastSeen,
          } as User;
          setUser(userWithDate);
          localStorage.setItem("user", JSON.stringify(userWithDate));

      } catch (error: any) {
           if (error.code === 'auth/email-already-in-use') {
                throw new Error("An account with this email address already exists.");
            }
            console.error("Registration Error:", error);
            throw new Error(error.message || "An unknown registration error occurred.");
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      if (user) {
        const userRef = doc(db, "users", user.id);
        await updateDoc(userRef, { lastSeen: new Date() });
      }
      await signOut(auth);
      // onAuthStateChanged will handle clearing user state and localStorage
      router.push("/");
    } catch (error) {
        console.error("Error signing out: ", error);
        // Still attempt to clear client-side data even if server call fails
        setUser(null);
        localStorage.removeItem("user");
        router.push("/");
    }
  }, [router, user]);
  
  const updateUser = useCallback(async (updatedUserData: User) => {
      const updatedUser = await updateUserInDb(updatedUserData);
      setUser(updatedUser);
      localStorage.setItem("user", JSON.stringify(updatedUser));
  }, []);
  
  const value = { user, login, register, logout, updateUser, loading };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
