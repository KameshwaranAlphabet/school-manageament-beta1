
import { faker } from '@faker-js/faker';
import type { IndentOrder, IndentItem, CartItem, IndentStatus, User, StockItem } from '@/types';
import { db } from './firebase';
import { collection, getDocs, doc, setDoc, updateDoc, deleteDoc, query, orderBy, where, writeBatch, runTransaction } from 'firebase/firestore';


const toIndentOrder = (doc: any): IndentOrder => {
    const data = doc.data();
    return {
        ...data,
        id: doc.id,
        createdAt: data.createdAt.toDate(),
        approvedAt: data.approvedAt?.toDate(),
        rejectedAt: data.rejectedAt?.toDate(),
        packedAt: data.packedAt?.toDate(),
        completedAt: data.completedAt?.toDate(),
    } as IndentOrder;
}

export const getIndentOrders = async (): Promise<IndentOrder[]> => {
    const ordersCol = collection(db, 'indent-orders');
    const q = query(ordersCol, orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toIndentOrder);
};

export const getIndentOrdersByTeacher = async (teacherId: string): Promise<IndentOrder[]> => {
    const ordersCol = collection(db, 'indent-orders');
    const q = query(ordersCol, where('teacherId', '==', teacherId), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toIndentOrder);
};

export const getIndentOrdersByStatus = async (status: IndentStatus): Promise<IndentOrder[]> => {
    const ordersCol = collection(db, 'indent-orders');
    const q = query(ordersCol, where('status', '==', status), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(toIndentOrder);
};


export const placeOrder = async (teacherId: string, cartItems: CartItem[], notes?: string): Promise<IndentOrder> => {
    const orderItems: IndentItem[] = cartItems.map(item => ({
        ...item,
        status: 'pending',
    }));
    
    const newOrderRef = doc(collection(db, 'indent-orders'));
    const newOrder: IndentOrder = {
        id: newOrderRef.id,
        orderId: `IND-${faker.string.alphanumeric(6).toUpperCase()}`,
        teacherId,
        items: orderItems,
        status: 'pending',
        notes,
        createdAt: new Date(),
    };
    await setDoc(newOrderRef, newOrder);
    return newOrder;
};

export const approveOrder = async (orderId: string, approvedItems: { itemId: string; approvedQuantity: number; itemName: string; unit: string; }[], rejectedItems: { itemId: string; }[], adminId: string): Promise<IndentOrder> => {
    const orderRef = doc(db, 'indent-orders', orderId);
    
    return await runTransaction(db, async (transaction) => {
        const orderDoc = await transaction.get(orderRef);
        if (!orderDoc.exists()) throw new Error("Order not found");

        const orderData = orderDoc.data() as IndentOrder;
        
        let allApproved = true;
        let anyApproved = false;

        const updatedItems = orderData.items.map(item => {
            const approvedInfo = approvedItems.find(a => a.itemId === item.itemId);
            if (approvedInfo) {
                anyApproved = true;
                if (approvedInfo.approvedQuantity !== item.quantity) allApproved = false;
                return {
                    ...item,
                    status: approvedInfo.approvedQuantity === item.quantity ? 'approved' : 'partially-approved',
                    approvedQuantity: approvedInfo.approvedQuantity,
                };
            } else {
                 allApproved = false;
                 return { ...item, status: 'rejected', approvedQuantity: 0 };
            }
        });

        let newStatus: IndentStatus = 'rejected';
        if (allApproved && anyApproved) {
            newStatus = 'approved';
        } else if (anyApproved) {
            newStatus = 'partially-approved';
        }

        transaction.update(orderRef, {
            items: updatedItems,
            status: newStatus,
            approvedBy: adminId,
            approvedAt: new Date(),
        });
        
        return { ...orderData, items: updatedItems, status: newStatus } as IndentOrder;
    });
};


export const updateOrderStatus = async (orderId: string, status: 'packed' | 'completed', staffId: string): Promise<IndentOrder> => {
    const orderRef = doc(db, 'indent-orders', orderId);
    
    if (status === 'completed') {
        await autoDeductStock(orderId, staffId);
    }
    
    const updateData: any = { status };
    if (status === 'packed') {
        updateData.packedBy = staffId;
        updateData.packedAt = new Date();
    } else if (status === 'completed') {
        updateData.completedAt = new Date();
    }
    
    await updateDoc(orderRef, updateData);
    return {} as IndentOrder; // The UI will refresh, so we don't need to return the full object
};


const autoDeductStock = async (orderId: string, staffId: string): Promise<void> => {
    
    await runTransaction(db, async (transaction) => {
        const orderRef = doc(db, 'indent-orders', orderId);
        const orderDoc = await transaction.get(orderRef);

        if (!orderDoc.exists()) throw new Error("Order not found for stock deduction.");
        const order = orderDoc.data() as IndentOrder;

        const errors = [];
        const stockUpdates: {ref: any, newQuantity: number}[] = [];

        for (const item of order.items) {
            if (item.itemId.startsWith('other-') || item.status === 'rejected' || !item.approvedQuantity) continue;
            
            const stockItemRef = doc(db, 'stock', item.itemId);
            const stockItemDoc = await transaction.get(stockItemRef);
            
            if (stockItemDoc.exists()) {
                const stockItemData = stockItemDoc.data() as StockItem;
                if (stockItemData.availableQuantity < item.approvedQuantity) {
                    errors.push(`Not enough stock for ${item.itemName}. Required: ${item.approvedQuantity}, Available: ${stockItemData.availableQuantity}`);
                } else {
                    stockUpdates.push({ ref: stockItemRef, newQuantity: stockItemData.availableQuantity - item.approvedQuantity });
                }
            } else {
                errors.push(`Stock item ${item.itemName} (${item.itemId}) not found for deduction.`);
            }
        }

        if(errors.length > 0) {
            throw new Error(errors.join('\n'));
        }

        stockUpdates.forEach(update => {
            transaction.update(update.ref, { 
                availableQuantity: update.newQuantity,
                lastUpdatedAt: new Date(),
                lastUpdatedBy: staffId,
            });
        });
    });
};

export const createWalkinOrder = async (teacherId: string, cartItems: CartItem[], adminId: string): Promise<IndentOrder> => {
    const orderItems: IndentItem[] = cartItems.map(item => ({
        ...item,
        status: 'approved',
        approvedQuantity: item.quantity,
    }));

    const newOrderRef = doc(collection(db, 'indent-orders'));
    const newOrder: IndentOrder = {
        id: newOrderRef.id,
        orderId: `IND-W${faker.string.alphanumeric(5).toUpperCase()}`, // 'W' for Walk-in
        teacherId,
        items: orderItems,
        status: 'approved',
        createdAt: new Date(),
        approvedBy: adminId,
        approvedAt: new Date(),
    };
    
    await setDoc(newOrderRef, newOrder);
    return newOrder;
};
