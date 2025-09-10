
import { faker } from '@faker-js/faker';
import { startOfWeek, endOfWeek, eachDayOfInterval, format, isSameDay, parse } from 'date-fns';
import type { CafeteriaMenu, Meal } from '@/types';
import { db } from './firebase';
import { doc, getDoc, setDoc, collection, getDocs, writeBatch } from 'firebase/firestore';


const getWeekMenuFromDb = async (date: Date): Promise<CafeteriaMenu[]> => {
    const start = startOfWeek(date, { weekStartsOn: 1 }); // Monday
    const weekKey = format(start, 'RRRR-II');
    const menuDocRef = doc(db, 'cafeteria-menus', weekKey);
    
    const docSnap = await getDoc(menuDocRef);

    if (docSnap.exists()) {
        const data = docSnap.data();
        // Convert Firestore Timestamps back to JS Dates
        const weekMenu = data.menus.map((m: any) => ({ ...m, date: m.date.toDate() }));
        return weekMenu;
    }

    return [];
};

export const getWeekMenu = async (date: Date): Promise<CafeteriaMenu[]> => {
    const weekMenu = await getWeekMenuFromDb(date);
    return Promise.resolve(weekMenu);
};

export const getTodaysMenu = async (): Promise<CafeteriaMenu | null> => {
    const today = new Date();
    const weekMenu = await getWeekMenuFromDb(today);
    const todayMenu = weekMenu.find(menu => isSameDay(menu.date, today));
    return Promise.resolve(todayMenu || null);
};

export const updateMenu = async (date: Date, meals: Omit<Meal, 'id'>[]): Promise<CafeteriaMenu> => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    const weekKey = format(start, 'RRRR-II');
    const menuDocRef = doc(db, 'cafeteria-menus', weekKey);
    
    let weekMenu = await getWeekMenuFromDb(date);
    let menuForDay = weekMenu.find(m => isSameDay(m.date, date));

    const mealsWithIds: Meal[] = meals.map(m => ({ ...m, id: faker.string.uuid() }));

    if (menuForDay) {
        menuForDay.meals = mealsWithIds;
    } else {
        menuForDay = { date, meals: mealsWithIds };
        weekMenu.push(menuForDay);
        weekMenu.sort((a,b) => a.date.getTime() - b.date.getTime());
    }

    await setDoc(menuDocRef, { menus: weekMenu });
    
    return Promise.resolve(menuForDay);
};

export const deleteMenu = async (date: Date): Promise<{ success: boolean }> => {
    const start = startOfWeek(date, { weekStartsOn: 1 });
    const weekKey = format(start, 'RRRR-II');
    const menuDocRef = doc(db, 'cafeteria-menus', weekKey);
    
    const docSnap = await getDoc(menuDocRef);

    if (docSnap.exists()) {
        let weekMenu = docSnap.data().menus.map((m: any) => ({ ...m, date: m.date.toDate() }));
        const menuForDay = weekMenu.find(m => isSameDay(m.date, date));
        if (menuForDay) {
            menuForDay.meals = [];
            await setDoc(menuDocRef, { menus: weekMenu });
            return Promise.resolve({ success: true });
        }
    }
    return Promise.resolve({ success: false });
};

export const deleteAllCafeteriaData = async (): Promise<{success: boolean}> => {
    const collectionRef = collection(db, 'cafeteria-menus');
    const snapshot = await getDocs(collectionRef);

    if (snapshot.empty) {
        return { success: true };
    }

    const batch = writeBatch(db);
    snapshot.docs.forEach(doc => {
        batch.delete(doc.ref);
    });

    await batch.commit();
    return { success: true };
};
