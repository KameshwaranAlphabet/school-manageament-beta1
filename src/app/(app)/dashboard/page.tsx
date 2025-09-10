
import { getAnnouncements } from "@/lib/announcements";
import { getEvents } from "@/lib/events";
import { DashboardClient } from "@/components/dashboard/dashboard-client";
import { getAllTickets } from "@/lib/helpdesk";
import { getTodaysMenu } from "@/lib/cafeteria";
import { getEventCategories } from "@/lib/event-categories";

export default async function DashboardPage() {
  const [announcements, events, tickets, todaysMenu, categories] = await Promise.all([
    getAnnouncements(),
    getEvents(),
    getAllTickets(),
    getTodaysMenu(),
    getEventCategories(),
  ]);

  return <DashboardClient 
    announcements={announcements}
    events={events}
    tickets={tickets}
    todaysMenu={todaysMenu}
    categories={categories}
  />;
}
