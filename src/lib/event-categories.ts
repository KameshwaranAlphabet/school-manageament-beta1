
import { faker } from '@faker-js/faker';
import type { EventCategory } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';


export const getEventCategories = async (): Promise<EventCategory[]> => {
    const categoriesCol = collection(db, 'event-categories');
    const q = query(categoriesCol, orderBy("name"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as EventCategory);
};

export const addEventCategory = async (category: Omit<EventCategory, 'id'>): Promise<EventCategory> => {
    const id = faker.string.uuid();
    const newCategory: EventCategory = {
        ...category,
        id,
    };
    await setDoc(doc(db, 'event-categories', id), newCategory);
    return newCategory;
};

export const updateEventCategory = async (updatedCategory: EventCategory): Promise<EventCategory> => {
    const categoryRef = doc(db, 'event-categories', updatedCategory.id);
    await updateDoc(categoryRef, { ...updatedCategory });
    return updatedCategory;
};

export const deleteEventCategory = async (categoryId: string): Promise<{ success: boolean }> => {
    const categoryRef = doc(db, 'event-categories', categoryId);
    await deleteDoc(categoryRef);
    return { success: true };
};
