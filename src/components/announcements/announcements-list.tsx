
"use client";

import type { Announcement } from '@/types';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { formatDistanceToNow } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Skeleton } from '../ui/skeleton';
import { memo } from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { getUserInitials, getUserColor } from '@/lib/utils';

interface AnnouncementsListProps {
    announcements: Announcement[];
    loading?: boolean;
    onReadMore: (announcement: Announcement) => void;
}

const categoryColors: Record<string, string> = {
    Academics: 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-700',
    Sports: 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700',
    Events: 'bg-purple-100 text-purple-800 border-purple-200 dark:bg-purple-900/50 dark:text-purple-200 dark:border-purple-700',
    General: 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-700/50 dark:text-gray-200 dark:border-gray-600',
    IT: 'bg-orange-100 text-orange-800 border-orange-200 dark:bg-orange-900/50 dark:text-orange-200 dark:border-orange-700',
}

function AnnouncementsListComponent({ announcements, loading, onReadMore }: AnnouncementsListProps) {

    if (loading) {
        return (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(3)].map((_, i) => (
                    <Card key={i}>
                        <CardHeader>
                            <Skeleton className="h-6 w-3/4" />
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-2/3" />
                            </div>
                        </CardContent>
                        <CardFooter className="flex justify-between items-center">
                             <div className="flex items-center gap-2">
                                <Skeleton className="h-8 w-8 rounded-full" />
                                <div className="space-y-1">
                                    <Skeleton className="h-4 w-24" />
                                    <Skeleton className="h-3 w-16" />
                                </div>
                            </div>
                            <Skeleton className="h-10 w-24" />
                        </CardFooter>
                    </Card>
                ))}
            </div>
        )
    }

    if (announcements.length === 0) {
        return (
             <Card className="text-center col-span-full">
                <CardContent className="p-8">
                    <p className="text-muted-foreground">There are no announcements for this category.</p>
                </CardContent>
            </Card>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" data-testid="announcements-list">
            {announcements.map((announcement) => (
                <Card key={announcement.id} className="flex flex-col">
                    <CardHeader>
                        <div className="flex justify-between items-start">
                            <CardTitle className="line-clamp-2 text-xl">{announcement.title}</CardTitle>
                            <Badge variant="outline" className={categoryColors[announcement.category]}>
                                {announcement.category}
                            </Badge>
                        </div>
                    </CardHeader>
                    <CardContent className="flex-grow">
                        <p className="line-clamp-3 text-sm text-muted-foreground">{announcement.content}</p>
                    </CardContent>
                    <CardFooter className="flex justify-between items-center">
                         <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Avatar className="h-8 w-8">
                                <AvatarImage src={announcement.authorAvatar} />
                                <AvatarFallback className={getUserColor(announcement.author)}>{getUserInitials(announcement.author)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <span className="font-semibold text-foreground">{announcement.author}</span>
                                <p>{formatDistanceToNow(announcement.createdAt, { addSuffix: true })}</p>
                            </div>
                        </div>
                        <Button variant="outline" onClick={() => onReadMore(announcement)}>Read More</Button>
                    </CardFooter>
                </Card>
            ))}
        </div>
    );
}

export const AnnouncementsList = memo(AnnouncementsListComponent);
