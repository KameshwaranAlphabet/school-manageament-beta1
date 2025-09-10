
"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Plus, Loader2, School, Briefcase, Calendar as CalendarIcon } from "lucide-react";
import { format } from "date-fns";
import type { EventAudience } from "@/types";
import { useAuth } from "@/hooks/use-auth";

const audienceMapping: Record<EventAudience, { role: string; color: string; icon: React.ElementType }> = {
  school: { role: 'Whole School', color: 'hsl(var(--chart-4))', icon: School },
  staff: { role: 'Staff', color: 'hsl(var(--chart-5))', icon: Briefcase },
};

interface CalendarControlsProps {
    currentDate: Date;
    isPending: boolean;
    onNextMonth: () => void;
    onPrevMonth: () => void;
    onSetCurrentDate: (date: Date) => void;
    audienceFilter: EventAudience[];
    onAudienceFilterChange: (audiences: EventAudience[]) => void;
    onNewEvent: () => void;
}

export function CalendarControls({
    currentDate,
    isPending,
    onNextMonth,
    onPrevMonth,
    onSetCurrentDate,
    audienceFilter,
    onAudienceFilterChange,
    onNewEvent
}: CalendarControlsProps) {

    const { user } = useAuth();
    const canCreateEvent = user?.role === 'admin';
    const isPrivilegedViewer = user?.role === 'admin' || user?.role === 'staff';

    const toggleAudienceFilter = (audience: EventAudience) => {
        onAudienceFilterChange(
             audienceFilter.includes(audience)
             ? audienceFilter.length === 1 ? audienceFilter : audienceFilter.filter(a => a !== audience)
             : [...audienceFilter, audience]
        )
    }

    return (
        <header className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-1 rounded-md border p-1">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={onPrevMonth}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <h2 className="text-base font-semibold w-32 text-center">
                    {format(currentDate, 'MMMM yyyy')}
                </h2>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={onNextMonth}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
             <Button variant="outline" className="hidden md:inline-flex" onClick={() => onSetCurrentDate(new Date())}>
                Today
            </Button>
            {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
          </div>
           {isPrivilegedViewer && (
                <div className="flex items-center gap-4 text-sm">
                {Object.entries(audienceMapping).map(([key, { role, color, icon: Icon }]) => (
                    <Button 
                        key={key} 
                        variant={audienceFilter.includes(key as EventAudience) ? 'default' : 'outline'}
                        size="sm"
                        className="flex items-center gap-2"
                        onClick={() => toggleAudienceFilter(key as EventAudience)}
                        style={{
                            '--primary-color': color,
                            '--primary-foreground-color': 'hsl(var(--primary-foreground))',
                            backgroundColor: audienceFilter.includes(key as EventAudience) ? 'var(--primary-color)' : 'transparent',
                            color: audienceFilter.includes(key as EventAudience) ? 'var(--primary-foreground-color)' : undefined,
                        } as React.CSSProperties}
                    >
                        <Icon className="h-4 w-4" /> {role}
                    </Button>
                ))}
              </div>
           )}
          {canCreateEvent && (
            <Button onClick={onNewEvent} className="w-full md:w-auto mt-2 md:mt-0">
              <Plus className="mr-2 h-4 w-4" />
              New Event
            </Button>
          )}
        </header>
    )
}
