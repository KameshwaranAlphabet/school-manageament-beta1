
"use client";

import type { SchoolEvent, EventCategory } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../ui/card';
import { Button } from '../ui/button';
import Link from 'next/link';
import { format, isToday } from 'date-fns';
import { Calendar } from 'lucide-react';
import { ScrollArea } from '../ui/scroll-area';

interface UpcomingEventsCardProps {
    events: SchoolEvent[];
    categories: EventCategory[];
}

export function UpcomingEventsCard({ events, categories }: UpcomingEventsCardProps) {
    const upcomingEvents = events
        .filter(event => new Date(event.start) >= new Date())
        .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime())
        .slice(0, 10);

    const getCategoryColor = (categoryId: string) => {
        return categories.find(c => c.id === categoryId)?.color || '#94a3b8';
    };
    
    return (
        <Card className="h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Calendar className="h-5 w-5 text-primary" />
                    School Happenings
                </CardTitle>
                <CardDescription>A glimpse of what's happening around the school.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[280px]">
                    <ul className="space-y-4 pr-4">
                        {upcomingEvents.map(event => (
                            <li key={event.id} className="flex items-start gap-4">
                                <div className="flex flex-col items-center">
                                    <div className="w-12 h-12 flex flex-col items-center justify-center rounded-md bg-muted">
                                        <div className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-t-md w-full text-center">{format(event.start, 'MMM')}</div>
                                        <div className="text-xl font-bold flex-1 flex items-center">{format(event.start, 'd')}</div>
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-semibold">{event.title}</h4>
                                    <p className="text-sm text-muted-foreground">
                                        {isToday(event.start) ? 'Today' : format(event.start, 'eeee')}
                                        {!event.allDay && ` at ${format(event.start, 'p')}`}
                                    </p>
                                    <div className="mt-1 h-2 w-12 rounded-full" style={{ backgroundColor: getCategoryColor(event.categoryId) }} />
                                </div>
                            </li>
                        ))}
                         {upcomingEvents.length === 0 && (
                            <div className="text-center text-muted-foreground py-10">
                                No upcoming events scheduled.
                            </div>
                        )}
                    </ul>
                </ScrollArea>
                 <Button asChild className="w-full mt-6">
                    <Link href="/calendar">View Full Calendar</Link>
                </Button>
            </CardContent>
        </Card>
    );
}
