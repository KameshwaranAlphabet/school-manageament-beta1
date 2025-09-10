
import { faker } from '@faker-js/faker';
import type { StockItem } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';


export const getStockItems = async (): Promise<StockItem[]> => {
    const stockCol = collection(db, 'stock');
    const q = query(stockCol, orderBy('itemName'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => {
        const data = doc.data();
        return {
            ...data,
            createdAt: data.createdAt.toDate(),
            lastUpdatedAt: data.lastUpdatedAt.toDate(),
        } as StockItem;
    });
};

export const addStockItem = async (item: Omit<StockItem, 'id' | 'createdAt' | 'lastUpdatedAt'>): Promise<StockItem> => {
    const id = `STK-${faker.string.alphanumeric(6).toUpperCase()}`;
    const newItem: StockItem = {
        ...item,
        id,
        createdAt: new Date(),
        lastUpdatedAt: new Date(),
    };
    await setDoc(doc(db, 'stock', id), newItem);
    return newItem;
};

export const updateStockItem = async (updatedItem: StockItem): Promise<StockItem> => {
    const itemWithTimestamp = { ...updatedItem, lastUpdatedAt: new Date() };
    const itemRef = doc(db, 'stock', updatedItem.id);
    await updateDoc(itemRef, { ...itemWithTimestamp });
    return itemWithTimestamp;
};

export const deleteStockItem = async (itemId: string): Promise<{ success: boolean }> => {
    const itemRef = doc(db, 'stock', itemId);
    await deleteDoc(itemRef);
    return { success: true };
};
