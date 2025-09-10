
import { faker } from '@faker-js/faker';
import type { SchoolEvent, EventCategory, EventAudience } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';


export const getEvents = async (): Promise<SchoolEvent[]> => {
    const eventsCol = collection(db, 'events');
    const q = query(eventsCol, orderBy('start', 'asc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            start: data.start.toDate(),
            end: data.end.toDate(),
            createdAt: data.createdAt ? data.createdAt.toDate() : data.start.toDate(),
        } as SchoolEvent
    });
};

export const addEvent = async (event: Omit<SchoolEvent, 'id'>): Promise<SchoolEvent> => {
  const id = faker.string.uuid();
  const newEvent: SchoolEvent = { ...event, id, createdAt: new Date() };
  await setDoc(doc(db, 'events', id), newEvent);
  return newEvent;
};

export const updateEvent = async (updatedEvent: SchoolEvent): Promise<SchoolEvent> => {
    const eventRef = doc(db, 'events', updatedEvent.id);
    await updateDoc(eventRef, { ...updatedEvent, createdAt: new Date() }); // update createdAt to signify an update for notifications
    return updatedEvent;
};

export const deleteEvent = async (eventId: string): Promise<{ success: boolean }> => {
  const eventRef = doc(db, 'events', eventId);
  await deleteDoc(eventRef);
  return { success: true };
};
