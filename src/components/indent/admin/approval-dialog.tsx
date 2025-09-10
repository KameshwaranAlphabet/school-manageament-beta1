
"use client";

import { useState, useEffect } from 'react';
import type { IndentOrder, IndentItem } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { Loader2, Check, X, MoreVertical } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';

interface ApprovalDialogProps {
    isOpen: boolean;
    onClose: () => void;
    order: IndentOrder;
    onApprove: (orderId: string, approvedItems: any[], rejectedItems: any[]) => void;
}

interface ApprovalItem extends IndentItem {
    approved: boolean;
}

export function ApprovalDialog({ isOpen, onClose, order, onApprove }: ApprovalDialogProps) {
    const [items, setItems] = useState<ApprovalItem[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (order) {
            setItems(order.items.map(item => ({ ...item, approved: true, approvedQuantity: item.quantity })));
        }
    }, [order]);

    const handleQuantityChange = (itemId: string, newQuantity: number) => {
        const itemToUpdate = items.find(i => i.itemId === itemId);
        if (!itemToUpdate) return;
        
        const validatedQuantity = Math.max(0, Math.min(itemToUpdate.quantity, newQuantity));
        
        setItems(items.map(item =>
            item.itemId === itemId ? { ...item, approvedQuantity: validatedQuantity, approved: validatedQuantity > 0 } : item
        ));
    };

    const handleApprovalToggle = (itemId: string, isChecked: boolean) => {
        setItems(items.map(item =>
            item.itemId === itemId ? { ...item, approved: isChecked, approvedQuantity: isChecked ? item.quantity : 0 } : item
        ));
    };

    const handleQuickAction = (itemId: string, action: 'approve' | 'reject') => {
         setItems(items.map(item => {
            if (item.itemId === itemId) {
                const approved = action === 'approve';
                return { ...item, approved, approvedQuantity: approved ? item.quantity : 0 };
            }
            return item;
         }));
    }
    
    const handleApproveAll = (isChecked: boolean) => {
        setItems(items.map(item => ({ ...item, approved: isChecked, approvedQuantity: isChecked ? item.quantity : 0 })));
    };
    
    const handleSubmit = () => {
        setIsSubmitting(true);
        const approvedItems = items
            .filter(item => item.approved && item.approvedQuantity && item.approvedQuantity > 0)
            .map(item => ({ itemId: item.itemId, approvedQuantity: item.approvedQuantity || 0, itemName: item.itemName, unit: item.unit }));
        
        const rejectedItems = items
            .filter(item => !item.approved || !item.approvedQuantity || item.approvedQuantity === 0)
            .map(item => ({ itemId: item.itemId, itemName: item.itemName, unit: item.unit }));

        onApprove(order.id, approvedItems, rejectedItems);
    }
    
    const allApproved = items.every(item => item.approved);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Review Order: {order.orderId}</DialogTitle>
                    <DialogDescription>
                        Approve, reject, or partially approve the items requested.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                     <div className="grid grid-cols-[auto,1fr,auto,auto] gap-x-4 items-center px-4 font-medium text-muted-foreground">
                        <div className="flex items-center gap-2">
                             <Checkbox id="approve-all" checked={allApproved} onCheckedChange={(checked) => handleApproveAll(!!checked)} />
                             <Label htmlFor="approve-all">Item</Label>
                        </div>
                        <div></div>
                        <div className="text-center">Requested</div>
                        <div className="text-center">To Be Issued</div>
                    </div>
                    <ScrollArea className="h-72">
                        <div className="space-y-2 pr-4">
                            {items.map(item => {
                                const isCustom = item.itemId.startsWith('other-');
                                return (
                                    <div key={item.itemId} className="grid grid-cols-[auto,1fr,auto,auto] gap-x-4 items-center p-2 rounded-md bg-muted/50">
                                        <Checkbox
                                            checked={item.approved}
                                            onCheckedChange={(checked) => handleApprovalToggle(item.itemId, !!checked)}
                                        />
                                        <Label>
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold">{item.itemName}</span>
                                                {isCustom && <Badge variant="outline">Custom</Badge>}
                                            </div>
                                            <span className="text-xs text-muted-foreground block">{item.unit}</span>
                                        </Label>
                                        <div className="text-center w-16 px-2 py-1 rounded-md bg-background">{item.quantity}</div>
                                        <div className="flex items-center gap-1">
                                            <Input
                                                type="number"
                                                value={item.approvedQuantity}
                                                onChange={(e) => handleQuantityChange(item.itemId, parseInt(e.target.value, 10))}
                                                className="w-16 h-8 text-center"
                                                disabled={!item.approved}
                                                max={item.quantity}
                                                min={0}
                                            />
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" className="h-8 w-8"><MoreVertical className="h-4 w-4" /></Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={() => handleQuickAction(item.itemId, 'approve')}><Check className="mr-2 h-4 w-4 text-green-500" />Approve Full</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleQuickAction(item.itemId, 'reject')}><X className="mr-2 h-4 w-4 text-red-500" />Reject Item</DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>
                    </ScrollArea>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handleSubmit} disabled={isSubmitting || items.filter(i => i.approved && i.approvedQuantity && i.approvedQuantity > 0).length === 0}>
                         {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Confirm & Process
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
