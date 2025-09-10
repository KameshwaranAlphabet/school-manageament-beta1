
import type { Notification, Announcement, Role } from '@/types';
import { getAnnouncements } from './announcements';
import { getEvents } from './events';

let notificationsCache: Notification[] = [];
let lastFetchTime: Date | null = null;

const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export const getNotifications = async (userRole?: Role): Promise<Notification[]> => {
    const now = new Date();
    // In a real app, caching should be per-user. For this demo, we'll refetch for admins.
    if (lastFetchTime && (now.getTime() - lastFetchTime.getTime() < CACHE_DURATION) && userRole !== 'admin') {
        return Promise.resolve(notificationsCache);
    }
    
    try {
        const announcementData = await getAnnouncements();
        const announcementNotifications: Notification[] = announcementData.slice(0, 10).map(announcement => ({
            id: `ann-${announcement.id}`,
            title: announcement.title,
            description: `A new announcement in "${announcement.category}" was posted.`,
            createdAt: announcement.createdAt,
            read: false, // In a real app, read status would be per-user in the DB
            link: `/announcements`,
            type: 'announcement',
        }));

        let allNotifications = [...announcementNotifications];

        // Only admins get event notifications
        if (userRole === 'admin') {
            const eventData = await getEvents();
            const eventNotifications: Notification[] = eventData
                .filter(event => (new Date().getTime() - event.createdAt.getTime()) < (7 * 24 * 60 * 60 * 1000)) // Only show events created in the last 7 days
                .map(event => ({
                    id: `evt-${event.id}`,
                    title: `Event: ${event.title}`,
                    description: `A new event has been created or updated.`,
                    createdAt: event.createdAt,
                    read: false,
                    link: `/calendar`,
                    type: 'event'
            }));
            allNotifications.push(...eventNotifications);
        }
        
        allNotifications.sort((a,b) => b.createdAt.getTime() - a.createdAt.getTime());
        
        const slicedNotifications = allNotifications.slice(0, 15);

        notificationsCache = slicedNotifications;
        lastFetchTime = now;
        return Promise.resolve(notificationsCache);

    } catch (error) {
        console.error("Failed to fetch data for notifications:", error);
        return Promise.resolve([]); // Return empty on error
    }
}

export const markAllAsRead = async (): Promise<void> => {
    // This is a client-side only operation for the demo.
    // In a real app, this would update a user's notification status in the DB.
    notificationsCache.forEach(n => n.read = true);
    return Promise.resolve();
}
