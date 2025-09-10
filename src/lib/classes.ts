
import { faker } from '@faker-js/faker';
import type { SchoolClass, User, Department } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';


export const getClasses = async (): Promise<SchoolClass[]> => {
    const classesCol = collection(db, 'classes');
    const q = query(classesCol, orderBy("name"));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => doc.data() as SchoolClass);
};

export const addClass = async (classData: Omit<SchoolClass, 'id'>): Promise<SchoolClass> => {
    const gradeMatch = classData.name.match(/Grade \d+/);
    const grade = gradeMatch ? gradeMatch[0] : undefined;
    const id = faker.string.uuid();
    const newClass: SchoolClass = { ...classData, id, grade };
    await setDoc(doc(db, 'classes', id), newClass);
    return newClass;
};

export const updateClass = async (updatedClass: SchoolClass): Promise<SchoolClass> => {
    const gradeMatch = updatedClass.name.match(/Grade \d+/);
    const grade = gradeMatch ? gradeMatch[0] : undefined;
    const finalClass = { ...updatedClass, grade };
    const classRef = doc(db, 'classes', updatedClass.id);
    await updateDoc(classRef, { ...finalClass });
    return finalClass;
};

export const deleteClass = async (classId: string): Promise<{ success: boolean }> => {
    const classRef = doc(db, 'classes', classId);
    await deleteDoc(classRef);
    return { success: true };
};
