
import type { Announcement, SchoolEvent, SupportTicket, SchoolPolicy, CafeteriaMenu, EventCategory } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { AnnouncementsCard } from "./announcements-card";
import { UpcomingEventsCard } from "./upcoming-events-card";
import { TodaysMenuCard } from "./todays-menu-card";
import { HelpdeskCard } from "./helpdesk-card";
import { useEffect, useState } from "react";

interface AdminDashboardProps {
  announcements: Announcement[];
  events: SchoolEvent[];
  tickets: SupportTicket[];
  todaysMenu: CafeteriaMenu | null;
  categories: EventCategory[];
}

export function AdminDashboard({ announcements, events, tickets, todaysMenu, categories }: AdminDashboardProps) {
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
      <p className="mb-8 text-muted-foreground">Here's the administrative overview of the school.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <UpcomingEventsCard events={events} categories={categories} />
        <AnnouncementsCard announcements={announcements} />
        <TodaysMenuCard menu={todaysMenu} />
        <HelpdeskCard tickets={tickets} />
      </div>
    </div>
  );
}
