
"use client";

import type { Announcement } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/card';
import { Button } from '../ui/button';
import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';
import { Megaphone } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

interface AnnouncementsCardProps {
    announcements: Announcement[];
}

export function AnnouncementsCard({ announcements }: AnnouncementsCardProps) {
    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Megaphone className="h-5 w-5 text-primary" />
                    Recent Announcements
                </CardTitle>
                <CardDescription>Latest school-wide updates.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow p-0">
                <ScrollArea className="h-full px-6">
                    <ul className="space-y-4">
                        {announcements.slice(0, 5).map(announcement => (
                            <li key={announcement.id}>
                                <h4 className="font-semibold text-sm truncate">{announcement.title}</h4>
                                <p className="text-xs text-muted-foreground">
                                    by {announcement.author} &bull; {formatDistanceToNow(announcement.createdAt, { addSuffix: true })}
                                </p>
                            </li>
                        ))}
                    </ul>
                </ScrollArea>
            </CardContent>
            <CardFooter className="pt-6">
                <Button asChild className="w-full">
                    <Link href="/announcements">View All Announcements</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
