
"use client";

import type { SupportTicket, User, TicketStatus } from "@/types";
import { Card, CardContent } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { formatDistanceToNow } from "date-fns";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { MoreHorizontal } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { getUserInitials, getUserColor } from "@/lib/utils";
import { useMemo } from "react";

interface TicketListProps {
    tickets: SupportTicket[];
    allUsers: User[];
    isAdmin: boolean;
    onStatusChange: (ticketId: string, status: TicketStatus) => void;
}

const statusColors: Record<TicketStatus, string> = {
    'Open': 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-200 dark:border-blue-700',
    'In Progress': 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-200 dark:border-yellow-700',
    'Closed': 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-200 dark:border-green-700',
}

export function TicketList({ tickets, allUsers, isAdmin, onStatusChange }: TicketListProps) {
    
    const usersById = useMemo(() => {
        const map = new Map<string, User>();
        allUsers.forEach(u => map.set(u.id, u));
        return map;
    }, [allUsers]);
    
    return (
        <Card>
            <CardContent className="p-0">
                <div className="overflow-x-auto">
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead className="w-[100px]">Ticket ID</TableHead>
                                {isAdmin && <TableHead className="w-[200px] hidden md:table-cell">Submitted By</TableHead>}
                                <TableHead>Subject</TableHead>
                                <TableHead className="hidden md:table-cell w-[180px]">Category</TableHead>
                                <TableHead className="w-[120px]">Status</TableHead>
                                <TableHead className="hidden md:table-cell w-[150px]">Last Updated</TableHead>
                                {isAdmin && <TableHead className="w-[80px] text-right">Actions</TableHead>}
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {tickets.length === 0 ? (
                                <TableRow>
                                    <TableCell colSpan={isAdmin ? 7 : 5} className="h-24 text-center">
                                        No tickets found.
                                    </TableCell>
                                </TableRow>
                            ) : (
                                tickets.map(ticket => {
                                    const user = usersById.get(ticket.submittedById);
                                    return (
                                        <TableRow key={ticket.id}>
                                            <TableCell className="font-mono text-xs">{ticket.ticketId}</TableCell>
                                             {isAdmin && (
                                                <TableCell className="hidden md:table-cell">
                                                    {user ? (
                                                         <div className="flex items-center gap-2">
                                                            <Avatar className="h-7 w-7">
                                                                <AvatarImage src={user.avatarUrl} alt={user.name} />
                                                                <AvatarFallback className={getUserColor(user.name)}>{getUserInitials(user.name)}</AvatarFallback>
                                                            </Avatar>
                                                            <div className="min-w-0">
                                                                <span className="font-medium truncate block">{user.name}</span>
                                                            </div>
                                                        </div>
                                                    ) : 'Unknown User'}
                                                </TableCell>
                                            )}
                                            <TableCell className="font-medium">
                                                <span className="truncate block">{ticket.subject}</span>
                                                {isAdmin && user && (
                                                     <div className="md:hidden text-xs text-muted-foreground">
                                                        by {user.name}
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell"><Badge variant="outline">{ticket.category}</Badge></TableCell>
                                            <TableCell>
                                                <Badge variant="outline" className={statusColors[ticket.status]}>
                                                    {ticket.status}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="hidden md:table-cell">{formatDistanceToNow(ticket.updatedAt, { addSuffix: true })}</TableCell>
                                            {isAdmin && (
                                                <TableCell className="text-right">
                                                    <DropdownMenu>
                                                        <DropdownMenuTrigger asChild>
                                                            <Button variant="ghost" size="icon">
                                                                <MoreHorizontal className="h-4 w-4" />
                                                            </Button>
                                                        </DropdownMenuTrigger>
                                                        <DropdownMenuContent>
                                                            <DropdownMenuItem onClick={() => onStatusChange(ticket.id, 'Open')}>Mark as Open</DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => onStatusChange(ticket.id, 'In Progress')}>Mark as In Progress</DropdownMenuItem>
                                                            <DropdownMenuItem onClick={() => onStatusChange(ticket.id, 'Closed')}>Mark as Closed</DropdownMenuItem>
                                                        </DropdownMenuContent>
                                                    </DropdownMenu>
                                                </TableCell>
                                            )}
                                        </TableRow>
                                    )
                                })
                            )}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
        </Card>
    )
}
