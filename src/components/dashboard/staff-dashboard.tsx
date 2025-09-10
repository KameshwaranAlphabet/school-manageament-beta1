
"use client";

import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { BookOpen } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import type { Announcement, SchoolEvent, SupportTicket, CafeteriaMenu, EventCategory } from '@/types';
import { AnnouncementsCard } from './announcements-card';
import { UpcomingEventsCard } from './upcoming-events-card';
import { HelpdeskCard } from './helpdesk-card';
import { useEffect, useState } from "react";

interface StaffDashboardProps {
    announcements: Announcement[];
    events: SchoolEvent[];
    tickets: SupportTicket[];
    todaysMenu: CafeteriaMenu | null;
    categories: EventCategory[];
}

export function StaffDashboard({ announcements, events, tickets, todaysMenu, categories }: StaffDashboardProps) {
    const { user } = useAuth();
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        const hour = new Date().getHours();
        if (hour < 12) {
        setGreeting('Happy morning');
        } else if (hour < 17) {
        setGreeting('Happy afternoon');
        } else {
        setGreeting('Happy evening');
        }
    }, []);
  
  return (
    <div className="p-4 md:p-8">
      <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">{greeting}, {user?.name.split(' ')[0]}!</h1>
      <p className="mb-8 text-muted-foreground">Here's what's happening today.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <UpcomingEventsCard events={events} categories={categories} />
        <AnnouncementsCard announcements={announcements} />
        <TodaysMenuCard menu={todaysMenu} />
        <HelpdeskCard tickets={tickets} />
        <Card className="flex flex-col md:col-span-2">
            <CardHeader>
            <CardTitle className="flex items-center gap-2 text-xl">
                <BookOpen className="h-5 w-5 text-primary" />
                Your Classes
            </CardTitle>
            <CardDescription>An overview of the classes you teach.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow">
                 <p className="text-sm text-muted-foreground">View your assigned classes and enrolled students.</p>
            </CardContent>
            <CardFooter className="pt-6">
            <Button className="w-full" asChild>
                <Link href="/my-classes">Manage Classes</Link>
            </Button>
            </CardFooter>
        </Card>
      </div>
    </div>
  );
}
