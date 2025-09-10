
import { CalendarView } from "@/components/calendar/calendar-view";
import { getEvents } from "@/lib/events";
import { getEventCategories } from "@/lib/event-categories";
import { Card } from "@/components/ui/card";


export default async function CalendarPage() {
    const [initialEvents, initialCategories] = await Promise.all([
        getEvents(),
        getEventCategories()
    ]);
    
    return (
        <div className="h-full flex flex-col p-4 md:p-6 lg:p-8">
            <CalendarView initialEvents={initialEvents} initialCategories={initialCategories} />
        </div>
    )
}
