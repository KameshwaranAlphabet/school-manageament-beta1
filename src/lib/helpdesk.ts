
import { faker } from '@faker-js/faker';
import type { SupportTicket, TicketCategory, TicketStatus, User } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, query, orderBy, where, addDoc, runTransaction, deleteDoc } from 'firebase/firestore';


const toSupportTicket = (doc: any): SupportTicket => {
    const data = doc.data();
    return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt.toDate(),
        updatedAt: data.updatedAt.toDate(),
    } as SupportTicket;
}

export const getTicketsForUser = async (userId: string): Promise<SupportTicket[]> => {
    const ticketsCol = collection(db, 'tickets');
    const q = query(ticketsCol, where('submittedById', '==', userId), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toSupportTicket);
};

export const getAllTickets = async (): Promise<SupportTicket[]> => {
    const ticketsCol = collection(db, 'tickets');
    const q = query(ticketsCol, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toSupportTicket);
}

export const addTicket = async (ticketData: Omit<SupportTicket, 'id' | 'ticketId' | 'createdAt' | 'updatedAt' | 'status' | 'submittedByName' | 'submittedByAvatar'>, user: User): Promise<SupportTicket> => {
    const counterRef = doc(db, 'counters', 'tickets');
    
    let ticketNumber;
    await runTransaction(db, async (transaction) => {
        const counterDoc = await transaction.get(counterRef);
        if (!counterDoc.exists()) {
            ticketNumber = 1;
            transaction.set(counterRef, { currentNumber: ticketNumber });
        } else {
            ticketNumber = counterDoc.data().currentNumber + 1;
            transaction.update(counterRef, { currentNumber: ticketNumber });
        }
    });

    const newTicketData = {
        ...ticketData,
        submittedById: user.id,
        submittedByName: user.name,
        submittedByAvatar: user.avatarUrl || '',
        ticketId: `TCK-${String(ticketNumber).padStart(3, '0')}`,
        status: 'Open' as TicketStatus,
        createdAt: new Date(),
        updatedAt: new Date(),
    };
    
    const docRef = await addDoc(collection(db, 'tickets'), newTicketData);
    
    return {
        ...newTicketData,
        id: docRef.id,
    };
};


export const updateTicketStatus = async (ticketId: string, status: TicketStatus, adminId: string): Promise<SupportTicket> => {
    const ticketRef = doc(db, 'tickets', ticketId);
    
    const updateData: Partial<SupportTicket> = {
        status,
        updatedAt: new Date(),
        resolvedById: status === 'Closed' ? adminId : undefined,
    };

    await updateDoc(ticketRef, updateData);
    
    // In a real app you'd fetch the updated doc, but for client-side updates this is fine
    // This part is a bit of a mock as we don't have the full ticket object here.
    const docSnap = await getDoc(ticketRef);
    return toSupportTicket(docSnap);
}
