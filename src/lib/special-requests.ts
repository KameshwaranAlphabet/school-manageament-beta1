
import type { SpecialRequestStatus } from '@/types';
import { db } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

const configDocRef = doc(db, 'app-config', 'special-requests');

export const getSpecialRequestStatus = async (): Promise<SpecialRequestStatus> => {
    try {
        const docSnap = await getDoc(configDocRef);
        if (docSnap.exists()) {
            return docSnap.data() as SpecialRequestStatus;
        }
        // Default status if not set
        return { isEnabled: false, message: '' };
    } catch (error) {
        console.error("Error fetching special request status:", error);
        return { isEnabled: false, message: '' };
    }
};

export const setSpecialRequestStatus = async (status: SpecialRequestStatus): Promise<SpecialRequestStatus> => {
    await setDoc(configDocRef, status);
    return status;
};
