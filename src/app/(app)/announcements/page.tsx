
import { getAnnouncements } from '@/lib/announcements';
import { getClasses } from '@/lib/classes';
import { AnnouncementsPageClient } from '@/components/announcements/announcements-page-client';


export default async function AnnouncementsPage() {
    const [initialAnnouncements, initialClasses] = await Promise.all([
        getAnnouncements(),
        getClasses()
    ]);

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
