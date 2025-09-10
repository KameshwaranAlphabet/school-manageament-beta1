
import { faker } from '@faker-js/faker';
import type { SchoolPolicy } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';


export const getPolicies = async (): Promise<SchoolPolicy[]> => {
    const policiesCol = collection(db, 'policies');
    const q = query(policiesCol, orderBy('category'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            createdAt: data.createdAt.toDate(),
            updatedAt: data.updatedAt.toDate(),
        } as SchoolPolicy;
    });
};

export const addPolicy = async (policy: Omit<SchoolPolicy, 'id' | 'createdAt' | 'updatedAt'>): Promise<SchoolPolicy> => {
    const id = faker.string.uuid();
    const newPolicy: SchoolPolicy = {
        ...policy,
        id,
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    await setDoc(doc(db, 'policies', id), newPolicy);
    return newPolicy;
};

export const updatePolicy = async (updatedPolicy: SchoolPolicy): Promise<SchoolPolicy> => {
    const policyWithTimestamp = { ...updatedPolicy, updatedAt: new Date() };
    const policyRef = doc(db, 'policies', updatedPolicy.id);
    await updateDoc(policyRef, { ...policyWithTimestamp });
    return policyWithTimestamp;
};

export const deletePolicy = async (policyId: string): Promise<{ success: boolean }> => {
    const policyRef = doc(db, 'policies', policyId);
    await deleteDoc(policyRef);
    return { success: true };
};
