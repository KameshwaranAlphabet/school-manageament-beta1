
"use client";

import type { IndentOrder } from '@/types';
import { cn } from '@/lib/utils';
import { Check, Hourglass, Package, PackageCheck, ShoppingCart, ThumbsDown, UserCheck } from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"

interface OrderTimelineProps {
    order: IndentOrder;
}

const timelineStatusOrder: IndentOrder['status'][] = ['pending', 'approved', 'partially-approved', 'rejected', 'packed', 'completed'];

const getStatusInfo = (order: IndentOrder) => {
    const { status, createdAt, approvedAt, packedAt, completedAt, rejectedAt } = order;

    const getApprovalStepName = () => {
        if (status === 'rejected') return 'Rejected';
        if (status === 'partially-approved') return 'Partially Approved';
        return 'Approved';
    }

    const steps = [
        { 
            name: 'Placed', 
            status: 'pending', 
            date: createdAt, 
            icon: ShoppingCart,
            isCompleted: true // always completed if order exists
        },
        { 
            name: getApprovalStepName(), 
            status: status === 'rejected' ? 'rejected' : 'approved', 
            date: approvedAt || rejectedAt, 
            icon: status === 'rejected' ? ThumbsDown : UserCheck,
            isCompleted: !!approvedAt || !!rejectedAt
        },
        { 
            name: 'Packed', 
            status: 'packed', 
            date: packedAt, 
            icon: Package,
            isCompleted: !!packedAt
        },
        { 
            name: 'Ready for Pickup', 
            status: 'completed', 
            date: completedAt, 
            icon: PackageCheck,
            isCompleted: !!completedAt
        },
    ];

    if (status === 'rejected') {
        return steps.filter(s => s.status === 'pending' || s.status === 'rejected');
    }

    return steps;
};

export function OrderTimeline({ order }: OrderTimelineProps) {
    const timelineSteps = getStatusInfo(order);

    return (
         <TooltipProvider>
            <div className="space-y-8 p-2">
                <div className="flex justify-between">
                    {timelineSteps.map((step, index) => {
                        const Icon = step.icon;
                        const isLast = index === timelineSteps.length - 1;
                        return (
                            <div key={step.name} className="flex-1 relative flex flex-col items-center">
                                {/* Connector line */}
                                {!isLast && (
                                     <div className={cn(
                                        "absolute top-[18px] left-1/2 w-full h-0.5",
                                        step.isCompleted ? 'bg-primary' : 'bg-border'
                                     )} />
                                )}

                                {/* Step Icon */}
                                <div className={cn(
                                    "z-10 h-9 w-9 rounded-full flex items-center justify-center transition-colors duration-300",
                                    step.isCompleted ? 'bg-primary text-primary-foreground' : 'bg-muted border-2 text-muted-foreground'
                                )}>
                                    <Icon className="h-5 w-5" />
                                </div>

                                {/* Step Label */}
                                <div className="text-center mt-2">
                                    <p className="text-sm font-semibold">{step.name}</p>
                                    {step.date ? (
                                        <Tooltip>
                                            <TooltipTrigger asChild>
                                                <p className="text-xs text-muted-foreground cursor-default">
                                                    {formatDistanceToNow(step.date, { addSuffix: true })}
                                                </p>
                                            </TooltipTrigger>
                                            <TooltipContent>
                                                <p>{format(step.date, 'PPP p')}</p>
                                            </TooltipContent>
                                        </Tooltip>
                                    ) : (
                                         <p className="text-xs text-muted-foreground">Pending</p>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>

                <div className="rounded-md border p-4">
                    <h4 className="font-semibold mb-2 text-sm">Item Details</h4>
                    <ul className="space-y-2">
                        {order.items.map(item => (
                            <li key={item.itemId} className={cn(
                                "flex justify-between items-center text-sm p-2 rounded-md",
                                item.status === 'rejected' ? 'bg-red-500/5' : 'bg-muted/50'
                            )}>
                                <div className="flex items-center gap-2">
                                    <span className={cn(item.status === 'rejected' && "line-through text-muted-foreground")}>
                                        {item.itemName}
                                    </span>
                                </div>
                                <div className="font-mono text-xs md:text-sm">
                                    {item.status === 'partially-approved' && `${item.approvedQuantity} / `}
                                    {item.quantity} {item.unit}
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </TooltipProvider>
    )
}
