
"use client";

import { useState } from 'react';
import type { IndentOrder, User } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { format } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getUserInitials, getUserColor } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { approveOrder } from '@/lib/indents';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';
import { ApprovalDialog } from './approval-dialog';


interface PendingOrdersPanelProps {
    orders: IndentOrder[];
    allUsers: User[];
    onOrderUpdate: () => void;
}

export function PendingOrdersPanel({ orders, allUsers, onOrderUpdate }: PendingOrdersPanelProps) {
    const usersById = new Map(allUsers.map(u => [u.id, u]));
    const [processingId, setProcessingId] = useState<string | null>(null);
    const [selectedOrder, setSelectedOrder] = useState<IndentOrder | null>(null);
    const { toast } = useToast();
    const { user } = useAuth();
    
    if (orders.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Pending Indent Requests</CardTitle>
                    <CardDescription>Review and approve new requests from teachers.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground p-8">
                        No pending orders to review.
                    </div>
                </CardContent>
            </Card>
        )
    }
    
    const handleApprove = async (orderId: string, approvedItems: any[], rejectedItems: any[]) => {
        setProcessingId(orderId);
        const order = orders.find(o => o.id === orderId);
        if (!order || !user) return;
        
        try {
            await approveOrder(orderId, approvedItems, rejectedItems, user.id);
            toast({ title: "Order Processed", description: `Order ${order.orderId} has been updated.` });
            onOrderUpdate();
        } catch (error) {
            toast({ variant: 'destructive', title: "Approval Failed" });
        } finally {
            setProcessingId(null);
            setSelectedOrder(null);
        }
    };


    return (
        <>
        <Card>
            <CardHeader>
                <CardTitle>Pending Indent Requests</CardTitle>
                <CardDescription>Review and approve new requests from teachers.</CardDescription>
            </CardHeader>
            <CardContent>
                 <Accordion type="single" collapsible className="w-full space-y-2">
                    {orders.map(order => {
                        const teacher = usersById.get(order.teacherId);
                        const isProcessing = processingId === order.id;
                        return (
                             <AccordionItem value={order.id} key={order.id} className="border rounded-lg bg-card">
                                <AccordionTrigger className="p-4 hover:no-underline" disabled={isProcessing}>
                                    <div className="flex justify-between items-center w-full">
                                        <div className="text-left flex items-center gap-4">
                                             {isProcessing && <Loader2 className="h-5 w-5 animate-spin" />}
                                            {teacher && !isProcessing && (
                                                <Avatar className="h-10 w-10">
                                                    <AvatarImage src={teacher.avatarUrl} />
                                                    <AvatarFallback className={getUserColor(teacher.name)}>{getUserInitials(teacher.name)}</AvatarFallback>
                                                </Avatar>
                                            )}
                                            <div>
                                                <div className="font-semibold">{teacher?.name || 'Unknown Teacher'}</div>
                                                <div className="text-sm text-muted-foreground">{order.orderId} &bull; {format(order.createdAt, 'PPP')}</div>
                                            </div>
                                        </div>
                                        <Badge variant="outline" className="mr-4">{order.items.length} items</Badge>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="p-4 pt-0">
                                    <ul className="space-y-2">
                                        {order.items.map(item => (
                                            <li key={item.itemId} className="flex justify-between items-center text-sm p-2 rounded-md bg-muted/50">
                                                <span>{item.itemName}</span>
                                                <span className="font-mono">{item.quantity} {item.unit}</span>
                                            </li>
                                        ))}
                                    </ul>
                                     <div className="flex justify-end gap-2 mt-4">
                                        <Button size="sm" disabled={isProcessing} onClick={() => setSelectedOrder(order)}>
                                            Review & Approve
                                        </Button>
                                    </div>
                                </AccordionContent>
                             </AccordionItem>
                        )
                    })}
                 </Accordion>
            </CardContent>
        </Card>

        {selectedOrder && (
            <ApprovalDialog 
                order={selectedOrder}
                isOpen={!!selectedOrder}
                onClose={() => setSelectedOrder(null)}
                onApprove={handleApprove}
            />
        )}
        </>
    )
}
