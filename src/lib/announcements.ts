
import { faker } from '@faker-js/faker';
import type { Announcement } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, deleteDoc, query, orderBy, Timestamp } from 'firebase/firestore';


export const getAnnouncements = async (): Promise<Announcement[]> => {
    const announcementsCol = collection(db, 'announcements');
    const q = query(announcementsCol, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            createdAt: data.createdAt.toDate(),
        } as Announcement;
    });
};

export const addAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt'>): Promise<Announcement> => {
    const id = faker.string.uuid();
    
    const announcementToSave = {
      ...announcement,
      id,
      createdAt: Timestamp.fromDate(new Date()),
      targetValues: announcement.targetValues || [], // Ensure targetValues is always an array
    };
    
    await setDoc(doc(db, 'announcements', id), announcementToSave);
    
    return {
        ...announcement,
        id,
        createdAt: new Date(),
    };
};

export const deleteAnnouncement = async (announcementId: string): Promise<{ success: boolean }> => {
    const docRef = doc(db, 'announcements', announcementId);
    await deleteDoc(docRef);
    return { success: true };
};
