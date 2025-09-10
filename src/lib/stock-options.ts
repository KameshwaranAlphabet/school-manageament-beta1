
import { db } from './firebase';
import { doc, getDoc, setDoc, updateDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

type OptionType = 'category' | 'unit' | 'location';

const getOptionsDoc = async (optionType: OptionType) => {
    const docRef = doc(db, 'stock-options', optionType);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
        return docSnap.data().values as string[];
    } else {
        // If the document doesn't exist, create it with an empty array
        await setDoc(docRef, { values: [] });
        return [];
    }
};

export const getStockOptions = async (optionType: OptionType): Promise<string[]> => {
    const options = await getOptionsDoc(optionType);
    return options.sort();
};

export const addStockOption = async (optionType: OptionType, option: string): Promise<string> => {
    const docRef = doc(db, 'stock-options', optionType);
    // Ensure the document exists before trying to update it.
    const docSnap = await getDoc(docRef);
    if (!docSnap.exists()) {
        await setDoc(docRef, { values: [option] });
    } else {
        await updateDoc(docRef, {
            values: arrayUnion(option)
        });
    }
    return option;
};

export const deleteStockOption = async (optionType: OptionType, optionToDelete: string): Promise<{ success: boolean }> => {
    try {
        const docRef = doc(db, 'stock-options', optionType);
        await updateDoc(docRef, {
            values: arrayRemove(optionToDelete)
        });
        return { success: true };
    } catch (error) {
        console.error("Error deleting stock option:", error);
        return { success: false };
    }
};
