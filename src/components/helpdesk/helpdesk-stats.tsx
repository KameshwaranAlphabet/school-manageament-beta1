
"use client"

import type { SupportTicket, TicketCategory, TicketStatus } from "@/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useMemo } from 'react';
import { subDays } from "date-fns";
import { Ticket, Clock, AlertTriangle, MessageSquare, User, Wrench } from 'lucide-react';
import { cn } from "@/lib/utils";

type TicketFilter = {
    status?: TicketStatus;
    category?: TicketCategory;
    isAging?: boolean;
}

interface HelpdeskStatsProps {
    tickets: SupportTicket[];
    onFilterChange: (filter: TicketFilter) => void;
    activeFilter: TicketFilter | null;
}

const StatCard = ({ title, value, icon: Icon, onClick, isActive }: { title: string, value: number, icon: React.ElementType, onClick: () => void, isActive: boolean }) => (
    <Card 
        className={cn(
            "cursor-pointer transition-all hover:border-primary/50",
            isActive && "border-primary ring-2 ring-primary/50"
        )}
        onClick={onClick}
    >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
        </CardContent>
    </Card>
);


export function HelpdeskStats({ tickets, onFilterChange, activeFilter }: HelpdeskStatsProps) {
    const stats = useMemo(() => {
        const open = tickets.filter(t => t.status === 'Open').length;
        const inProgress = tickets.filter(t => t.status === 'In Progress').length;
        const agingTickets = tickets.filter(t => t.status !== 'Closed' && new Date(t.createdAt) < subDays(new Date(), 7)).length;

        const ticketsByCategory: Record<TicketCategory, number> = {
            'General Inquiry': tickets.filter(t => t.category === 'General Inquiry').length,
            'Profile Change Request': tickets.filter(t => t.category === 'Profile Change Request').length,
            'Technical Support': tickets.filter(t => t.category === 'Technical Support').length,
        };
        
        return { open, inProgress, agingTickets, ticketsByCategory };

    }, [tickets]);

    const isFilterActive = (filter: TicketFilter) => {
        return JSON.stringify(filter) === JSON.stringify(activeFilter);
    }

    return (
        <div className="mb-8">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
                <StatCard title="Open Tickets" value={stats.open} icon={Ticket} onClick={() => onFilterChange({ status: 'Open' })} isActive={isFilterActive({ status: 'Open'})} />
                <StatCard title="In Progress" value={stats.inProgress} icon={Clock} onClick={() => onFilterChange({ status: 'In Progress' })} isActive={isFilterActive({ status: 'In Progress'})}/>
                <StatCard title="Aging Tickets (>7d)" value={stats.agingTickets} icon={AlertTriangle} onClick={() => onFilterChange({ isAging: true })} isActive={isFilterActive({ isAging: true })} />
                <StatCard title="General Inquiry" value={stats.ticketsByCategory['General Inquiry']} icon={MessageSquare} onClick={() => onFilterChange({ category: 'General Inquiry' })} isActive={isFilterActive({ category: 'General Inquiry'})}/>
                <StatCard title="Profile Requests" value={stats.ticketsByCategory['Profile Change Request']} icon={User} onClick={() => onFilterChange({ category: 'Profile Change Request' })} isActive={isFilterActive({ category: 'Profile Change Request'})}/>
                <StatCard title="Tech Support" value={stats.ticketsByCategory['Technical Support']} icon={Wrench} onClick={() => onFilterChange({ category: 'Technical Support' })} isActive={isFilterActive({ category: 'Technical Support'})}/>
            </div>
        </div>
    )
}
