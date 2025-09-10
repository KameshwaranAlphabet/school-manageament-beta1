
"use client";

import { useState, useMemo } from 'react';
import type { SupportTicket, User, TicketStatus, TicketCategory } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { Button } from '@/components/ui/button';
import { Plus, X } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useRouter, useSearchParams } from 'next/navigation';
import { TicketList } from './ticket-list';
import { SubmitTicketDialog } from './submit-ticket-dialog';
import { addTicket, updateTicketStatus, getAllTickets } from '@/lib/helpdesk';
import { HelpdeskStats } from './helpdesk-stats';
import { subDays } from 'date-fns';

interface HelpdeskClientProps {
    initialTickets: SupportTicket[];
    allUsers: User[];
}

type TicketFilter = {
    status?: TicketStatus;
    category?: TicketCategory;
    isAging?: boolean;
}

export function HelpdeskClient({ initialTickets, allUsers }: HelpdeskClientProps) {
    const { user } = useAuth();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { toast } = useToast();

    const defaultSubject = searchParams.get('subject') || '';
    const [isDialogOpen, setIsDialogOpen] = useState(!!defaultSubject);
    const [tickets, setTickets] = useState(initialTickets);
    const [activeFilter, setActiveFilter] = useState<TicketFilter | null>(null);

    const isAdmin = user?.role === 'admin';

    const displayedTickets = useMemo(() => {
        let baseTickets = isAdmin ? tickets : tickets.filter(t => t.submittedById === user?.id);

        if (!activeFilter) {
            return baseTickets;
        }

        return baseTickets.filter(ticket => {
            if (activeFilter.status && ticket.status !== activeFilter.status) return false;
            if (activeFilter.category && ticket.category !== activeFilter.category) return false;
            if (activeFilter.isAging && (ticket.status === 'Closed' || new Date(ticket.createdAt) >= subDays(new Date(), 7))) return false;
            return true;
        });

    }, [tickets, isAdmin, user, activeFilter]);

    const refreshTickets = async () => {
        const freshTickets = await getAllTickets();
        setTickets(freshTickets);
        router.refresh();
    };

    const handleTicketSubmit = async (data: { subject: string, category: TicketCategory, description: string }) => {
        if (!user) return;
        try {
            await addTicket({ ...data, submittedById: user.id });
            toast({ title: "Ticket Submitted!", description: "We've received your request and will get back to you shortly." });
            setIsDialogOpen(false);
            await refreshTickets();
        } catch (error) {
            toast({ variant: 'destructive', title: "Submission Failed", description: "Could not submit your ticket. Please try again." });
        }
    };

    const handleStatusChange = async (ticketId: string, status: TicketStatus) => {
        if (!user || !isAdmin) return;
        try {
            const updatedTicket = await updateTicketStatus(ticketId, status, user.id);
            setTickets(prev => prev.map(t => t.id === ticketId ? updatedTicket : t));
            toast({ title: "Status Updated", description: `Ticket has been marked as ${status}.`});
        } catch(error) {
            toast({ variant: 'destructive', title: "Update Failed", description: "Could not update ticket status." });
        }
    }
    
    const handleFilterChange = (filter: TicketFilter) => {
        // If clicking the same filter, clear it. Otherwise, set it.
        if (JSON.stringify(filter) === JSON.stringify(activeFilter)) {
            setActiveFilter(null);
        } else {
            setActiveFilter(filter);
        }
    }

    const getFilterDescription = () => {
        if (!activeFilter) return '';
        const parts = [];
        if (activeFilter.isAging) parts.push('Aging');
        if (activeFilter.status) parts.push(activeFilter.status);
        if (activeFilter.category) parts.push(activeFilter.category);
        return parts.join(' & ');
    };

    return (
        <>
            {isAdmin && (
                <HelpdeskStats 
                    tickets={tickets} 
                    onFilterChange={handleFilterChange}
                    activeFilter={activeFilter}
                />
            )}

            <div className="flex justify-between items-center mb-4">
                 {activeFilter ? (
                    <div className="flex items-center gap-2">
                        <h3 className="text-lg font-semibold text-foreground">
                            Showing {displayedTickets.length} {getFilterDescription()} tickets
                        </h3>
                         <Button variant="ghost" size="icon" onClick={() => setActiveFilter(null)}>
                            <X className="h-4 w-4" />
                            <span className="sr-only">Clear filter</span>
                        </Button>
                    </div>
                ) : <div />}
                <Button onClick={() => setIsDialogOpen(true)}>
                    <Plus className="mr-2 h-4 w-4" />
                    New Ticket
                </Button>
            </div>
            
            <TicketList 
                tickets={displayedTickets}
                allUsers={allUsers}
                isAdmin={isAdmin}
                onStatusChange={handleStatusChange}
            />

            <SubmitTicketDialog
                isOpen={isDialogOpen}
                onClose={() => setIsDialogOpen(false)}
                onSubmit={handleTicketSubmit}
                defaultSubject={defaultSubject}
            />
        </>
    );
}
