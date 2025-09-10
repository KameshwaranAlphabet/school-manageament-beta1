
"use client";

import { useMemo } from 'react';
import type { IndentOrder, User } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { format, isThisMonth } from 'date-fns';

interface MonthlyOrdersDialogProps {
    isOpen: boolean;
    onClose: () => void;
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

export function MonthlyOrdersDialog({ isOpen, onClose, orders, allUsers }: MonthlyOrdersDialogProps) {
    const usersById = useMemo(() => new Map(allUsers.map(u => [u.id, u])), [allUsers]);

    const monthlyOrders = useMemo(() => {
        return orders.filter(o => isThisMonth(new Date(o.createdAt)));
    }, [orders]);


    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Orders Placed This Month</DialogTitle>
                    <DialogDescription>
                        A list of all indent orders created in the current month.
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-96 my-4">
                     <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Order ID</TableHead>
                                    <TableHead>Teacher</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Items</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {monthlyOrders.length > 0 ? monthlyOrders.map(order => {
                                     const teacher = usersById.get(order.teacherId);
                                     return (
                                        <TableRow key={order.id}>
                                            <TableCell className="font-mono text-xs">{order.orderId}</TableCell>
                                            <TableCell>{teacher?.name || 'Unknown'}</TableCell>
                                            <TableCell>{format(order.createdAt, 'PPP')}</TableCell>
                                            <TableCell>
                                                <Badge className={statusColors[order.status]}>
                                                    {order.status.replace('-', ' ')}
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-right">{order.items.length}</TableCell>
                                        </TableRow>
                                    )
                                }) : (
                                     <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            No orders have been placed this month.
                                        </TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
