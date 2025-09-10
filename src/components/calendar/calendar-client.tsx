
"use client";

import { useState, useMemo, useTransition, useEffect } from "react";
import {
  add,
  sub,
  format,
  isSameDay,
  eachDayOfInterval,
  startOfDay,
  endOfDay
} from "date-fns";
import { addEvent, updateEvent, deleteEvent, getEvents } from "@/lib/events";
import type { SchoolEvent, EventCategory, EventAudience } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { EventDialog } from "./event-dialog";
import { useRouter } from "next/navigation";
import { CalendarGrid } from "./calendar-grid";
import { CalendarControls } from "./calendar-controls";


interface CalendarClientProps {
  initialEvents: SchoolEvent[];
  initialCategories: EventCategory[];
}

export function CalendarClient({ initialEvents, initialCategories }: CalendarClientProps) {
  const { user } = useAuth();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<SchoolEvent[]>(initialEvents);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<SchoolEvent | null>(null);
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [audienceFilter, setAudienceFilter] = useState<EventAudience[]>(['school', 'staff']);

  const canCreateEvent = user?.role === "admin";

  const handleNextMonth = () => {
    setCurrentDate(add(currentDate, { months: 1 }));
  };

  const handlePrevMonth = () => {
    setCurrentDate(sub(currentDate, { months: 1 }));
  };
  
  const handleOpenNewEventDialog = (date: Date) => {
    if (!canCreateEvent) return;
    setSelectedEvent(null);
    setSelectedDate(date);
    setIsDialogOpen(true);
  }

  const handleOpenEditEventDialog = (event: SchoolEvent) => {
    setSelectedEvent(event);
    setSelectedDate(event.start);
    setIsDialogOpen(true);
  }
  
  const refreshEvents = () => {
      startTransition(async () => {
          const updatedEvents = await getEvents();
          setEvents(updatedEvents);
          router.refresh();
      });
  }

  const handleSaveEvent = async (data: Omit<SchoolEvent, "id" | "createdBy">) => {
    if (!user || !canCreateEvent) return;

    if (selectedEvent) {
      await updateEvent({ ...data, id: selectedEvent.id, createdBy: selectedEvent.createdBy });
    } else {
      await addEvent({ ...data, createdBy: user.id });
    }
    refreshEvents();
  };
  
  const handleDeleteEvent = async (eventId: string) => {
      if (!canCreateEvent) return;
      await deleteEvent(eventId);
      refreshEvents();
  }

  const filteredEvents = useMemo(() => {
    if (!user) return [];
    
    const isPrivilegedUser = user.role === 'admin' || user.role === 'staff';
    
    return events.filter(event => {
        const isVisibleToRole = isPrivilegedUser || event.audience === 'school';
        const isInFilter = audienceFilter.includes(event.audience);
        return isVisibleToRole && isInFilter;
    });

  }, [events, user, audienceFilter]);
  
  const eventsByDay = useMemo(() => {
    const eventMap = new Map<string, SchoolEvent[]>();
    filteredEvents.forEach(event => {
        const daysInEvent = eachDayOfInterval({
            start: startOfDay(event.start),
            end: endOfDay(event.end)
        });

        daysInEvent.forEach(day => {
            const dayKey = format(day, 'yyyy-MM-dd');
            if (!eventMap.has(dayKey)) {
                eventMap.set(dayKey, []);
            }
            // Avoid duplicating the event if it's already on that day in the map
            if (!eventMap.get(dayKey)!.find(e => e.id === event.id)) {
                 eventMap.get(dayKey)!.push(event);
            }
        });
    });
     // Sort events within each day
    eventMap.forEach(dayEvents => {
        dayEvents.sort((a,b) => a.start.getTime() - b.start.getTime());
    });
    return eventMap;
  }, [filteredEvents]);

  
  return (
    <>
      <CalendarControls 
        currentDate={currentDate}
        isPending={isPending}
        onNextMonth={handleNextMonth}
        onPrevMonth={handlePrevMonth}
        onSetCurrentDate={setCurrentDate}
        audienceFilter={audienceFilter}
        onAudienceFilterChange={setAudienceFilter}
        onNewEvent={() => handleOpenNewEventDialog(new Date())}
      />
      <div className="flex-grow mt-6">
         <CalendarGrid 
            currentDate={currentDate}
            eventsByDay={eventsByDay}
            categories={initialCategories}
            onOpenNewEventDialog={handleOpenNewEventDialog}
            onOpenEditEventDialog={handleOpenEditEventDialog}
         />
      </div>
     
      {isDialogOpen && (
         <EventDialog
            isOpen={isDialogOpen}
            onClose={() => setIsDialogOpen(false)}
            onSave={handleSaveEvent}
            onDelete={handleDeleteEvent}
            event={selectedEvent}
            selectedDate={selectedDate}
            categories={initialCategories}
        />
      )}
    </>
  );
}
