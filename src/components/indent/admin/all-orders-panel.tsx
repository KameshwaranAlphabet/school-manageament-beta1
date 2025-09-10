
"use client";

import type { IndentOrder, User } from '@/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format, formatDistanceToNow } from 'date-fns';
import { useMemo } from 'react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import { getUserColor, getUserInitials } from '@/lib/utils';

interface AllOrdersPanelProps {
    orders: IndentOrder[];
    allUsers: User[];
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    'partially-approved': 'bg-blue-100 text-blue-800',
    packed: 'bg-purple-100 text-purple-800',
    completed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};


export function AllOrdersPanel({ orders, allUsers }: AllOrdersPanelProps) {
    const usersById = useMemo(() => new Map(allUsers.map(u => [u.id, u])), [allUsers]);

    return (
        <Card>
            <CardHeader>
                <CardTitle>All Indent Orders</CardTitle>
                <CardDescription>A complete history of all indent requests in the system.</CardDescription>
            </CardHeader>
            <CardContent>
                <ScrollArea className="h-[60vh]">
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order ID</TableHead>
                                    <TableHead>Teacher</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead>Items</TableHead>
                                    <TableHead>Last Updated</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {orders.length > 0 ? (
                                    orders.map(order => {
                                        const teacher = usersById.get(order.teacherId);
                                        return (
                                             <TableRow key={order.id}>
                                                <TableCell className="font-mono text-xs">{order.orderId}</TableCell>
                                                <TableCell>
                                                    {teacher ? (
                                                        <div className="flex items-center gap-2">
                                                            <Avatar className="h-7 w-7">
                                                                <AvatarImage src={teacher.avatarUrl} alt={teacher.name} />
                                                                <AvatarFallback className={getUserColor(teacher.name)}>{getUserInitials(teacher.name)}</AvatarFallback>
                                                            </Avatar>
                                                            <span>{teacher.name}</span>
                                                        </div>
                                                    ) : 'Unknown'}
                                                </TableCell>
                                                <TableCell>{format(order.createdAt, 'PPP')}</TableCell>
                                                <TableCell>
                                                    <Badge className={statusColors[order.status]}>
                                                        {order.status.replace('-', ' ')}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell>{order.items.length}</TableCell>
                                                <TableCell>{formatDistanceToNow(order.completedAt || order.packedAt || order.approvedAt || order.createdAt, { addSuffix: true })}</TableCell>
                                            </TableRow>
                                        )
                                    })
                                ) : (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-24 text-center">
                                            No orders match the current filter.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </ScrollArea>
            </CardContent>
        </Card>
    );
}

    