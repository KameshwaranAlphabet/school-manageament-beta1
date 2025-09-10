
"use client";

import { useAuth } from "@/hooks/use-auth";
import { TodaysMenuCard } from "./todays-menu-card";
import { AnnouncementsCard } from "./announcements-card";
import type { Announcement, SchoolEvent, SupportTicket, CafeteriaMenu, EventCategory } from "@/types";
import { UpcomingEventsCard } from "./upcoming-events-card";
import { HelpdeskCard } from "./helpdesk-card";
import { useState, useEffect } from "react";

const motivationalQuotes = [
  "The beautiful thing about learning is that no one can take it away from you.",
  "Your attitude, not your aptitude, will determine your altitude.",
  "If you are not willing to learn, no one can help you. If you are determined to learn, no one can stop you.",
  "Success is not final, failure is not fatal: it is the courage to continue that counts.",
  "The future belongs to those who believe in the beauty of their dreams.",
  "The only way to do great work is to love what you do.",
  "Believe you can and you're halfway there.",
  "The expert in anything was once a beginner."
];


interface StudentDashboardProps {
  announcements: Announcement[];
  events: SchoolEvent[];
  tickets: SupportTicket[];
  todaysMenu: CafeteriaMenu | null;
  categories: EventCategory[];
}

export function StudentDashboard({ announcements, events, tickets, todaysMenu, categories }: StudentDashboardProps) {
    const { user } = useAuth();
    const [quote, setQuote] = useState("");
    const [greeting, setGreeting] = useState('');

    useEffect(() => {
        setQuote(motivationalQuotes[Math.floor(Math.random() * motivationalQuotes.length)]);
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
      <p className="mb-8 text-muted-foreground italic">"{quote}"</p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <UpcomingEventsCard events={events} categories={categories} />
        <AnnouncementsCard announcements={announcements} />
        <TodaysMenuCard menu={todaysMenu} />
        <HelpdeskCard tickets={tickets} />
      </div>
    </div>
  );
}
