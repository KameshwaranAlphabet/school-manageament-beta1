import type { SchoolEvent, EventCategory } from "@/types";
import { CalendarClient } from "./calendar-client";

interface CalendarViewProps {
    initialEvents: SchoolEvent[];
    initialCategories: EventCategory[];
}

export function CalendarView({ initialEvents, initialCategories }: CalendarViewProps) {
  return <CalendarClient initialEvents={initialEvents} initialCategories={initialCategories} />;
}
