
"use client";

import { getAnnouncements } from '@/lib/announcements';
import { getClasses } from '@/lib/classes';
import { AnnouncementsPageClient } from '@/components/announcements/announcements-page-client';
import { useAuth } from '@/hooks/use-auth';
import type { SchoolClass } from '@/types';
import { useEffect, useState } from 'react';

export default function AnnouncementsPage() {
    const { user } = useAuth();
    const [initialClasses, setInitialClasses] = useState<SchoolClass[]>([]);
    const [initialAnnouncements, setInitialAnnouncements] = useState<any[]>([]);

    useEffect(() => {
        const canPost = user?.role === 'admin' || (user?.role === 'staff' && user?.canPostAnnouncements);
        
        async function fetchData() {
            const announcements = await getAnnouncements();
            setInitialAnnouncements(announcements);

            if (canPost) {
                const classes = await getClasses();
                setInitialClasses(classes);
            }
        }
        
        if (user) {
            fetchData();
        }
    }, [user]);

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
