
"use client";

import { useState, useEffect, useMemo } from 'react';
import type { StockItem, User, CartItem } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Table, TableBody, TableCell, TableRow } from '@/components/ui/table';
import { Plus, Minus, Check, ChevronsUpDown, Trash2, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/use-auth';
import { createWalkinOrder } from '@/lib/indents';
import { cn } from '@/lib/utils';

interface WalkinOrderDialogProps {
    isOpen: boolean;
    onClose: () => void;
    allUsers: User[];
    stockItems: StockItem[];
    onOrderPlaced: () => void;
}

export function WalkinOrderDialog({ isOpen, onClose, allUsers, stockItems, onOrderPlaced }: WalkinOrderDialogProps) {
    const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
    const [cart, setCart] = useState<CartItem[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const { toast } = useToast();
    const { user } = useAuth();
    
    const [openTeacherSelect, setOpenTeacherSelect] = useState(false)

    const teachers = useMemo(() => allUsers.filter(u => u.role === 'staff' && u.details?.staffDetails?.staffGroup === 'Teacher'), [allUsers]);

    const availableStock = useMemo(() => {
        const lowercasedQuery = searchQuery.toLowerCase();
        return stockItems.filter(item =>
            item.availableQuantity > 0 &&
            (
                item.itemName.toLowerCase().includes(lowercasedQuery) ||
                item.id.toLowerCase().includes(lowercasedQuery)
            )
        );
    }, [stockItems, searchQuery]);

    const addToCart = (item: StockItem) => {
        const existingItem = cart.find(cartItem => cartItem.itemId === item.id);
        if (existingItem) {
            setCart(cart.map(cartItem => cartItem.itemId === item.id ? { ...cartItem, quantity: Math.min(item.availableQuantity, cartItem.quantity + 1) } : cartItem));
        } else {
            setCart([...cart, { itemId: item.id, itemName: item.itemName, quantity: 1, unit: item.unit }]);
        }
    };

    const updateQuantity = (itemId: string, newQuantity: number) => {
        const stockItem = stockItems.find(item => item.id === itemId);
        if (!stockItem) return;

        const validatedQuantity = Math.min(stockItem.availableQuantity, Math.max(0, newQuantity));
        
        if (validatedQuantity === 0) {
            setCart(cart.filter(item => item.itemId !== itemId));
        } else {
            setCart(cart.map(item => item.itemId === itemId ? { ...item, quantity: validatedQuantity } : item));
        }
    };
    
    const handlePlaceOrder = async () => {
        if (!user || !selectedTeacherId || cart.length === 0) {
            toast({ variant: 'destructive', title: "Missing Information", description: "Please select a teacher and add items to the order." });
            return;
        }
        setIsSubmitting(true);
        try {
            await createWalkinOrder(selectedTeacherId, cart, user.id);
            toast({ title: "Walk-in Order Placed!", description: "The order has been approved and is ready for fulfillment." });
            onOrderPlaced();
            handleClose();
        } catch (error) {
            toast({ variant: 'destructive', title: "Order Failed", description: "Could not place the walk-in order." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleClose = () => {
        setCart([]);
        setSelectedTeacherId('');
        setSearchQuery('');
        onClose();
    };

    const cartTotalItems = cart.reduce((total, item) => total + item.quantity, 0);
    const selectedTeacherName = teachers.find(t => t.id === selectedTeacherId)?.name || "Select teacher...";


    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Create a Manual Walk-in Order</DialogTitle>
                    <DialogDescription>
                        Select a teacher and add items to create a pre-approved order for immediate fulfillment.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 flex-1 min-h-0">
                    {/* Left Panel: Stock List */}
                    <div className="flex flex-col gap-4">
                        <Input
                            placeholder="Search by name or ID..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                        <ScrollArea className="border rounded-md flex-1">
                            <Table>
                                <TableBody>
                                    {availableStock.length > 0 ? availableStock.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell>
                                                <div className="font-medium">{item.itemName}</div>
                                                <div className="text-xs text-muted-foreground">{item.id} &bull; {item.availableQuantity} {item.unit} available</div>
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <Button size="sm" variant="outline" onClick={() => addToCart(item)}>
                                                    <Plus className="h-4 w-4" />
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={2} className="text-center h-24 text-muted-foreground">
                                                No stock found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </ScrollArea>
                    </div>

                    {/* Right Panel: Order Details */}
                    <div className="flex flex-col gap-4">
                        <Popover open={openTeacherSelect} onOpenChange={setOpenTeacherSelect}>
                            <PopoverTrigger asChild>
                                <Button variant="outline" role="combobox" aria-expanded={openTeacherSelect} className="w-full justify-between">
                                    {selectedTeacherName}
                                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                <Command>
                                    <CommandInput placeholder="Search teacher..." />
                                    <CommandEmpty>No teacher found.</CommandEmpty>
                                    <CommandList>
                                        <CommandGroup>
                                            {teachers.map((teacher) => (
                                                <CommandItem
                                                    key={teacher.id}
                                                    value={teacher.id}
                                                    onSelect={(currentValue) => {
                                                        setSelectedTeacherId(currentValue === selectedTeacherId ? "" : currentValue)
                                                        setOpenTeacherSelect(false)
                                                    }}
                                                >
                                                    <Check className={cn("mr-2 h-4 w-4", selectedTeacherId === teacher.id ? "opacity-100" : "opacity-0")} />
                                                    {teacher.name}
                                                </CommandItem>
                                            ))}
                                        </CommandGroup>
                                    </CommandList>
                                </Command>
                            </PopoverContent>
                        </Popover>
                        
                        <ScrollArea className="border rounded-md flex-1">
                             {cart.length > 0 ? (
                                <Table>
                                    <TableBody>
                                        {cart.map(item => (
                                            <TableRow key={item.itemId}>
                                                <TableCell>
                                                    <div className="font-medium">{item.itemName}</div>
                                                    <div className="text-xs text-muted-foreground">{item.unit}</div>
                                                </TableCell>
                                                <TableCell className="w-48">
                                                    <div className="flex items-center gap-1">
                                                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.itemId, item.quantity - 1)}><Minus className="h-3 w-3"/></Button>
                                                        <Input
                                                            type="number"
                                                            value={item.quantity}
                                                            onChange={(e) => updateQuantity(item.itemId, parseInt(e.target.value, 10) || 0)}
                                                            className="w-12 h-8 text-center"
                                                        />
                                                        <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.itemId, item.quantity + 1)}><Plus className="h-3 w-3"/></Button>
                                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => updateQuantity(item.itemId, 0)}><Trash2 className="h-4 w-4"/></Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : (
                                <div className="text-center text-muted-foreground p-10">Add items from the stock list.</div>
                            )}
                        </ScrollArea>
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="outline" onClick={handleClose} disabled={isSubmitting}>Cancel</Button>
                    <Button onClick={handlePlaceOrder} disabled={isSubmitting || cart.length === 0 || !selectedTeacherId}>
                        {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Create Order ({cartTotalItems} items)
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
