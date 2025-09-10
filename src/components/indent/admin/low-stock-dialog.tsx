
"use client";

import type { StockItem } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface LowStockDialogProps {
    isOpen: boolean;
    onClose: () => void;
    stockItems: StockItem[];
}

export function LowStockDialog({ isOpen, onClose, stockItems }: LowStockDialogProps) {
    const lowStockItems = stockItems.filter(item => item.availableQuantity < (item.lowStockThreshold || 10));

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-2xl">
                <DialogHeader>
                    <DialogTitle>Low Stock Items</DialogTitle>
                    <DialogDescription>
                        These items have fallen below their set low-stock threshold. Consider restocking soon.
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-96 my-4">
                     <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Item Name</TableHead>
                                    <TableHead>Location</TableHead>
                                    <TableHead className="text-right">Available / Threshold</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {lowStockItems.length > 0 ? lowStockItems.map(item => (
                                     <TableRow key={item.id}>
                                        <TableCell className="font-medium">{item.itemName}</TableCell>
                                        <TableCell className="text-muted-foreground">{item.location}</TableCell>
                                        <TableCell className={cn("text-right font-bold text-destructive")}>
                                            {item.availableQuantity} / <span className="text-muted-foreground font-normal">{item.lowStockThreshold}</span>
                                            <Badge variant="outline" className="ml-2">{item.unit}</Badge>
                                        </TableCell>
                                    </TableRow>
                                )) : (
                                     <TableRow>
                                        <TableCell colSpan={3} className="h-24 text-center">
                                            No items are currently low on stock.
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
