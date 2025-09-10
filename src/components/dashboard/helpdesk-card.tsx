
"use client";

import type { SupportTicket } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/card';
import { Button } from '../ui/button';
import Link from 'next/link';
import { LifeBuoy } from 'lucide-react';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';

interface HelpdeskCardProps {
    tickets: SupportTicket[];
}

const statusColors: Record<SupportTicket['status'], string> = {
    'Open': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-700',
    'In Progress': 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200 dark:border-yellow-700',
    'Closed': 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700',
}

export function HelpdeskCard({ tickets }: HelpdeskCardProps) {
    const { user } = useAuth();
    const isAdmin = user?.role === 'admin';

    const displayedTickets = (isAdmin
        ? tickets.filter(t => t.status === 'Open' || t.status === 'In Progress')
        : tickets.filter(t => t.submittedById === user?.id)
    ).slice(0, 3);

    const title = isAdmin ? "Active Support Tickets" : "Your Recent Tickets";
    const description = isAdmin ? "An overview of open and in-progress tickets." : "A look at your recent support requests.";

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <LifeBuoy className="h-5 w-5 text-primary" />
                    {title}
                </CardTitle>
                <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow p-0">
                 <ScrollArea className="h-full px-6">
                     <ul className="space-y-4">
                        {displayedTickets.length > 0 ? displayedTickets.map(ticket => (
                            <li key={ticket.id} className="flex justify-between items-center">
                                <div className="flex-1 min-w-0">
                                    <p className="font-semibold text-sm truncate">{ticket.subject}</p>
                                    <p className="text-xs text-muted-foreground">{ticket.ticketId}</p>
                                </div>
                                <Badge variant="outline" className={statusColors[ticket.status]}>
                                    {ticket.status}
                                </Badge>
                            </li>
                        )) : (
                            <li className="text-center text-sm text-muted-foreground py-4">
                                {isAdmin ? "No active tickets." : "You have no recent tickets."}
                            </li>
                        )}
                    </ul>
                </ScrollArea>
            </CardContent>
            <CardFooter className="pt-6">
                <Button asChild className="w-full">
                    <Link href="/helpdesk">Go to Help Desk</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
