import { getAnnouncements } from '@/lib/announcements';
import { getClasses } from '@/lib/classes';
import { AnnouncementsPageClient } from '@/components/announcements/announcements-page-client';
import { getCurrentUser } from '@/lib/users-server';
import type { SchoolClass } from '@/types';

export default async function AnnouncementsPage() {
    const user = await getCurrentUser();
    let initialClasses: SchoolClass[] = [];

    const canPost = user?.role === 'admin' || (user?.role === 'staff' && user?.canPostAnnouncements);

    // Only fetch classes if the user has permission to post targeted announcements
    if (canPost) {
        initialClasses = await getClasses();
    }
    
    const initialAnnouncements = await getAnnouncements();

    return (
        <div className="p-4 md:p-8">
             <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">Announcements</h1>
             <p className="mb-8 text-muted-foreground">Stay updated with the latest news and announcements from the school.</p>
            <AnnouncementsPageClient 
                initialAnnouncements={initialAnnouncements} 
                initialClasses={initialClasses} 
            />
        </div>
    )
}
