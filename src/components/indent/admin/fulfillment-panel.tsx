
"use client";

import { useState } from 'react';
import type { IndentOrder, User } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { format } from 'date-fns';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { updateOrderStatus } from '@/lib/indents';
import { Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getUserInitials, getUserColor } from '@/lib/utils';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';

interface FulfillmentPanelProps {
    orders: IndentOrder[];
    allUsers: User[];
    onOrderUpdate: () => void;
}

interface FulfillmentAccordionContentProps {
    order: IndentOrder;
    isProcessing: boolean;
    onUpdateStatus: (orderId: string, status: 'packed' | 'completed') => void;
}

function FulfillmentAccordionContent({ order, isProcessing, onUpdateStatus }: FulfillmentAccordionContentProps) {
    return (
        <AccordionContent className="p-4 pt-0">
            {order.notes && (
                <div className="mb-4 rounded-md border border-amber-500/50 bg-amber-500/10 p-3" data-testid="teacher-note">
                    <p className="text-sm font-semibold text-amber-800 dark:text-amber-300">Teacher's Note:</p>
                    <p className="text-sm text-amber-700 dark:text-amber-400 italic">"{order.notes}"</p>
                </div>
            )}
            <div className="rounded-md border p-4 mb-4">
                <h4 className="font-semibold mb-2 text-sm">Packing List</h4>
                <ul className="space-y-2">
                    {order.items.map(item => {
                        const isRejected = item.status === 'rejected';
                        return (
                            <li key={item.itemId} className={cn(
                                "flex justify-between items-center text-sm p-2 rounded-md",
                                isRejected ? "bg-red-500/10" : "bg-muted/50"
                            )}>
                                <div className="flex items-center gap-2">
                                    {isRejected && <XCircle className="h-4 w-4 text-destructive" />}
                                    <span className={cn(isRejected && "line-through text-muted-foreground")}>{item.itemName}</span>
                                </div>
                                <span className="font-mono">{item.approvedQuantity || 0} / {item.quantity} {item.unit}</span>
                            </li>
                        )
                    })}
                </ul>
            </div>
            <div className="flex justify-end gap-2">
                {order.status !== 'packed' && (
                    <Button
                        size="sm"
                        onClick={() => onUpdateStatus(order.id, 'packed')}
                        disabled={isProcessing}
                    >
                        {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}
                        Mark as Packed
                    </Button>
                )}
                {order.status === 'packed' && (
                    <Button
                        size="sm"
                        onClick={() => onUpdateStatus(order.id, 'completed')}
                        disabled={isProcessing}
                    >
                        {isProcessing ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : <CheckCircle2 className="mr-2 h-4 w-4" />}
                        Mark as Completed & Deduct Stock
                    </Button>
                )}
            </div>
        </AccordionContent>
    )
}

export function FulfillmentPanel({ orders, allUsers, onOrderUpdate }: FulfillmentPanelProps) {
    const [processing, setProcessing] = useState<string | null>(null);
    const { user } = useAuth();
    const { toast } = useToast();
    const usersById = new Map(allUsers.map(u => [u.id, u]));

    const handleUpdateStatus = async (orderId: string, status: 'packed' | 'completed') => {
        if (!user) return;
        setProcessing(orderId);
        try {
            await updateOrderStatus(orderId, status, user.id);
            toast({ title: `Order ${status}!`, description: `The order has been marked as ${status}.` });
            onOrderUpdate();
        } catch (error: any) {
            toast({ variant: 'destructive', title: "Action Failed", description: error.message });
        } finally {
            setProcessing(null);
        }
    }
    
    if (orders.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Fulfillment Queue</CardTitle>
                    <CardDescription>Pack and complete approved indent requests.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="text-center text-muted-foreground p-8">
                        No orders are currently waiting for fulfillment.
                    </div>
                </CardContent>
            </Card>
        );
    }
    
    return (
        <Card>
             <CardHeader>
                <CardTitle>Fulfillment Queue</CardTitle>
                <CardDescription>Pack and complete approved indent requests.</CardDescription>
            </CardHeader>
            <CardContent>
                <Accordion type="single" collapsible className="w-full space-y-2">
                    {orders.map(order => {
                        const teacher = usersById.get(order.teacherId);
                        const isProcessing = processing === order.id;
                        return (
                            <AccordionItem value={order.id} key={order.id}>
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
                                         <Badge variant={order.status === 'packed' ? "default" : "secondary"} className="mr-4 capitalize">
                                            {order.status.replace('-', ' ')}
                                        </Badge>
                                    </div>
                                </AccordionTrigger>
                                <FulfillmentAccordionContent
                                    order={order}
                                    isProcessing={isProcessing}
                                    onUpdateStatus={handleUpdateStatus}
                                />
                            </AccordionItem>
                        );
                    })}
                </Accordion>
            </CardContent>
        </Card>
    )
}
