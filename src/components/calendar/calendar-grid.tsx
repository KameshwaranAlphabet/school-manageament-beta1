
"use client";

import { useMemo } from "react";
import {
  eachDayOfInterval,
  endOfMonth,
  startOfMonth,
  startOfWeek,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  isSameDay,
  addDays,
  differenceInDays,
} from "date-fns";
import { Button } from "@/components/ui/button";
import { Plus, School, Briefcase } from "lucide-react";
import { cn } from "@/lib/utils";
import type { SchoolEvent, EventCategory, EventAudience } from "@/types";
import { useAuth } from "@/hooks/use-auth";
import { Card } from "../ui/card";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";


const audienceMapping: Record<EventAudience, { role: string; color: string; icon: React.ElementType }> = {
  school: { role: 'Whole School', color: '#3b82f6', icon: School },
  staff: { role: 'Staff', color: '#8b5cf6', icon: Briefcase },
};

interface CalendarGridProps {
    currentDate: Date;
    eventsByDay: Map<string, SchoolEvent[]>;
    categories: EventCategory[];
    onOpenNewEventDialog: (date: Date) => void;
    onOpenEditEventDialog: (event: SchoolEvent) => void;
}

export function CalendarGrid({
    currentDate,
    eventsByDay,
    categories,
    onOpenNewEventDialog,
    onOpenEditEventDialog
}: CalendarGridProps) {
  const { user } = useAuth();
  
  const firstDayOfMonth = startOfMonth(currentDate);
  const lastDayOfMonth = endOfMonth(currentDate);
  const firstDayOfCalendar = startOfWeek(firstDayOfMonth);
  
  // Dynamically calculate the end of the calendar view
  // Show 6 weeks if the month spans 6 weeks, otherwise 5
  const lastDayOfGrid = endOfWeek(lastDayOfMonth);
  const daysInGrid = differenceInDays(lastDayOfGrid, firstDayOfCalendar) + 1;
  const lastDayOfCalendar = addDays(firstDayOfCalendar, daysInGrid > 35 ? 41 : 34);


  const days = eachDayOfInterval({
    start: firstDayOfCalendar,
    end: lastDayOfCalendar,
  });

  const canCreateEvent = user?.role === "admin";
  
  const getCategoryColor = (categoryId: string) => {
      return categories.find(c => c.id === categoryId)?.color || '#94a3b8'; // Default to a slate color
  }

  const gridRowsClass = days.length > 35 ? 'grid-rows-6' : 'grid-rows-5';

  return (
    <Card className="h-full w-full shadow-2xl overflow-hidden flex flex-col min-h-0">
      <div className="grid grid-cols-7 border-b">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
          <div
            key={day}
            className="border-r last:border-r-0 p-2 text-center text-sm font-medium text-muted-foreground"
          >
            <span className="hidden md:inline">{day}</span>
            <span className="md:hidden">{day.charAt(0)}</span>
          </div>
        ))}
      </div>
      <div className={cn("flex-1 grid grid-cols-7", gridRowsClass)}>
        <TooltipProvider>
          {days.map((day, dayIdx) => {
            const dayKey = format(day, 'yyyy-MM-dd');
            const dayEvents = eventsByDay.get(dayKey) || [];
            
            return (
                <div
                key={day.toString()}
                className={cn(
                    "relative border-b border-r p-1.5 md:p-2 flex flex-col group",
                    !isSameMonth(day, currentDate) && "bg-muted/50",
                    "hover:bg-muted/70",
                    (dayIdx + 1) % 7 === 0 && "border-r-0", // remove border from last column
                    dayIdx >= days.length - 7 && "border-b-0" // remove border from last row
                )}
                >
                <span
                    className={cn(
                    "mb-1.5 flex h-6 w-6 items-center justify-center rounded-full text-sm",
                    isToday(day) && "bg-primary text-primary-foreground font-semibold",
                    !isSameMonth(day, currentDate) && "text-muted-foreground"
                    )}
                >
                    {format(day, "d")}
                </span>
                <div className="flex-1 space-y-1 overflow-y-auto">
                    {dayEvents.slice(0, 3).map((event) => {
                    const audInfo = audienceMapping[event.audience];
                    const Icon = audInfo?.icon || School;
                    const color = audInfo?.color || '#94a3b8';
                    return (
                        <Tooltip key={event.id}>
                        <TooltipTrigger asChild>
                            <div
                            className={cn(
                                "rounded-md px-1.5 py-0.5 text-xs text-foreground cursor-pointer hover:opacity-80 flex items-center gap-1"
                            )}
                            style={{ backgroundColor: getCategoryColor(event.categoryId) + '33' }}
                            onClick={(e) => { e.stopPropagation(); onOpenEditEventDialog(event); }}
                            >
                            <div className="flex shrink-0">
                                <Icon className="h-3 w-3" style={{ color: color }} />
                            </div>
                            <div className="flex-1 truncate">
                                {!event.allDay && <span className="font-semibold">{format(event.start, 'p')}</span>}
                                <span className={cn("ml-1", event.allDay && "font-semibold")}>{event.title}</span>
                            </div>
                            </div>
                        </TooltipTrigger>
                        <TooltipContent>
                            <p className="font-semibold">{event.title}</p>
                            {!event.allDay && <p>{format(event.start, 'p')} - {format(event.end, 'p')}</p>}
                        </TooltipContent>
                        </Tooltip>
                    )
                    })}
                    {dayEvents.length > 3 && (
                    <div className="text-xs text-muted-foreground px-2">
                        +{dayEvents.length - 3} more
                    </div>
                    )}
                </div>
                {canCreateEvent &&
                    <Button
                    size="icon"
                    variant="ghost"
                    className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => { e.stopPropagation(); onOpenNewEventDialog(day) }}
                    >
                    <Plus className="h-4 w-4" />
                    </Button>
                }
                </div>
            )
          })}
        </TooltipProvider>
      </div>
    </Card>
  );
}
