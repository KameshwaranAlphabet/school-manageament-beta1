
"use client";

import type { Announcement, SchoolEvent, SupportTicket, SchoolPolicy, CafeteriaMenu, EventCategory } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { StaffDashboard } from "@/components/dashboard/staff-dashboard";
import { StudentDashboard } from "@/components/dashboard/student-dashboard";

interface DashboardClientProps {
  announcements: Announcement[];
  events: SchoolEvent[];
  tickets: SupportTicket[];
  todaysMenu: CafeteriaMenu | null;
  categories: EventCategory[];
}

export function DashboardClient({ announcements, events, tickets, todaysMenu, categories }: DashboardClientProps) {
  const { user } = useAuth();

  const renderDashboard = () => {
    switch (user?.role) {
      case "admin":
      case "indent-admin":
        return <AdminDashboard 
          announcements={announcements}
          events={events}
          tickets={tickets}
          todaysMenu={todaysMenu}
          categories={categories}
        />;
      case "staff":
        return <StaffDashboard 
          announcements={announcements} 
          events={events} 
          tickets={tickets}
          todaysMenu={todaysMenu}
          categories={categories}
        />;
      case "student":
        return <StudentDashboard 
          announcements={announcements} 
          events={events} 
          tickets={tickets}
          todaysMenu={todaysMenu}
          categories={categories}
        />;
      default:
        return (
            <div className="flex h-screen w-full items-center justify-center">
                <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-t-transparent" />
            </div>
        );
    }
  };

  return <>{renderDashboard()}</>;
}
