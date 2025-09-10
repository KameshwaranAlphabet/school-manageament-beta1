

"use client";

import { useState, useEffect, useMemo } from 'react';
import type { StockItem, CartItem, IndentOrder, StockCategory, SpecialRequestStatus } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Minus, ShoppingCart, Trash2, PackageSearch, History, Pencil, Info, Sparkles } from 'lucide-react';
import { placeOrder, getIndentOrdersByTeacher } from '@/lib/indents';
import { getSpecialRequestStatus } from '@/lib/special-requests';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { getDay, format, formatDistanceToNow, subDays } from 'date-fns';
import { Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { cn } from '@/lib/utils';
import { OrderTimeline } from './order-timeline';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"


interface TeacherStockViewProps {
    initialStock: StockItem[];
    initialOrders: IndentOrder[];
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-blue-100 text-blue-800',
    'partially-approved': 'bg-blue-100 text-blue-800',
    packed: 'bg-purple-100 text-purple-800',
    completed: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
};

const CustomItemForm = ({ onAddItem }: { onAddItem: (name: string, unit: string) => void }) => {
    const [name, setName] = useState('');
    const [unit, setUnit] = useState('');
    const [isOpen, setIsOpen] = useState(false);

    const handleSubmit = () => {
        if (name && unit) {
            onAddItem(name, unit);
            setName('');
            setUnit('');
            setIsOpen(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm">
                    <Sparkles className="mr-2 h-4 w-4" />
                    Request Custom Item
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Request a Custom Item</DialogTitle>
                    <DialogDescription>
                        If you can't find an item in the stock list, you can request it here.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="space-y-2">
                        <Label htmlFor="item-name">Item Name</Label>
                        <Input id="item-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., A2 Size Red Cardstock" />
                    </div>
                    <div className="space-y-2">
                        <Label htmlFor="item-unit">Unit</Label>
                        <Input id="item-unit" value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g., Packets, Sheets" />
                    </div>
                </div>
                <DialogFooter>
                     <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Cancel</Button>
                    <Button type="button" onClick={handleSubmit}>Add to Request</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};


export function TeacherStockView({ initialStock, initialOrders }: TeacherStockViewProps) {
    const [cart, setCart] = useState<CartItem[]>([]);
    const [orders, setOrders] = useState<IndentOrder[]>(initialOrders);
    const [specialRequestStatus, setSpecialRequestStatus] = useState<SpecialRequestStatus>({ isEnabled: false, message: '' });
    const [orderNotes, setOrderNotes] = useState('');
    
    const [searchQuery, setSearchQuery] = useState('');
    const { user } = useAuth();
    const { toast } = useToast();
    const [isSubmitting, setIsSubmitting] = useState(false);

    const isOrderDay = [3, 4].includes(getDay(new Date())); // Wednesday or Thursday
    const canPlaceOrder = isOrderDay || specialRequestStatus.isEnabled;

    useEffect(() => {
        setOrders(initialOrders);
        getSpecialRequestStatus().then(setSpecialRequestStatus);
    }, [initialOrders]);
    
    const addToCart = (item: StockItem) => {
        const existingItem = cart.find(cartItem => cartItem.itemId === item.id);
        if (existingItem) {
            setCart(cart.map(cartItem => cartItem.itemId === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem));
        } else {
            setCart([...cart, { itemId: item.id, itemName: item.itemName, quantity: 1, unit: item.unit, status: 'pending' }]);
        }
    };
    
    const addCustomItemToCart = (name: string, unit: string) => {
        const customItemId = `other-${Date.now()}`;
        setCart([...cart, { itemId: customItemId, itemName: name, quantity: 1, unit: unit, status: 'pending' }]);
        toast({
            title: "Custom Item Added",
            description: `"${name}" has been added to your request.`,
        });
    };

    const updateQuantity = (itemId: string, newQuantity: number) => {
        if (newQuantity <= 0) {
            setCart(cart.filter(item => item.itemId !== itemId));
        } else {
            setCart(cart.map(item => item.itemId === itemId ? { ...item, quantity: newQuantity } : item));
        }
    };

    const refreshOrders = async () => {
        if(user) {
            const userOrders = await getIndentOrdersByTeacher(user.id);
            setOrders(userOrders);
        }
    }
    
    const handlePlaceOrder = async () => {
        if (!user || cart.length === 0) return;
        setIsSubmitting(true);
        try {
            await placeOrder(user.id, cart, orderNotes);
            toast({ title: "Order Placed!", description: "Your indent request has been submitted for approval." });
            setCart([]);
            setOrderNotes('');
            await refreshOrders();
        } catch (error) {
            toast({ variant: 'destructive', title: "Order Failed", description: "Could not place your order. Please try again." });
        } finally {
            setIsSubmitting(false);
        }
    };

    const cartTotalItems = cart.reduce((total, item) => total + item.quantity, 0);

    const stockByCategory = useMemo(() => {
        const filteredStock = initialStock.filter(item =>
            item.itemName.toLowerCase().includes(searchQuery.toLowerCase()) && item.availableQuantity > 0
        );

        return filteredStock.reduce((acc, item) => {
            const category = item.category || 'Miscellaneous';
            if (!acc[category]) {
                acc[category] = [];
            }
            acc[category].push(item);
            return acc;
        }, {} as Record<StockCategory, StockItem[]>);
    }, [initialStock, searchQuery]);

    const categories = Object.keys(stockByCategory).filter(cat => stockByCategory[cat as StockCategory].length > 0) as StockCategory[];

    return (
        <>
        <Tabs defaultValue="new_request">
            <TabsList className="mb-4">
                <TabsTrigger value="new_request"><PackageSearch className="mr-2 h-4 w-4"/> New Request</TabsTrigger>
                <TabsTrigger value="order_history"><History className="mr-2 h-4 w-4"/> Order History</TabsTrigger>
            </TabsList>
            <TabsContent value="new_request">
                 {specialRequestStatus.isEnabled && (
                     <Alert className="mb-4 border-green-500/50 text-green-700 dark:text-green-300">
                        <Info className="h-4 w-4 !text-green-700 dark:!text-green-300" />
                        <AlertTitle className="font-bold">Special Request Mode is ON</AlertTitle>
                        <AlertDescription>
                            {specialRequestStatus.message || "You can currently place indent orders outside of the regular schedule."}
                        </AlertDescription>
                    </Alert>
                )}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2">
                        <Card>
                            <CardHeader>
                                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                                    <div>
                                        <CardTitle>Available Stock</CardTitle>
                                        <CardDescription>Browse available items and add them to your weekly indent request.</CardDescription>
                                    </div>
                                    <CustomItemForm onAddItem={addCustomItemToCart} />
                                </div>
                                 <Input 
                                    placeholder="Search for an item..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    className="mt-4"
                                />
                            </CardHeader>
                            <CardContent>
                                <ScrollArea className="h-[60vh] pr-4">
                                     <Accordion type="multiple" defaultValue={[]} className="w-full">
                                        {categories.map(category => (
                                            <AccordionItem value={category} key={category}>
                                                <AccordionTrigger className="text-lg font-semibold">{category}</AccordionTrigger>
                                                <AccordionContent>
                                                    <Table>
                                                        <TableBody>
                                                            {stockByCategory[category].map(item => (
                                                                <TableRow key={item.id}>
                                                                    <TableCell className="font-medium">{item.itemName}</TableCell>
                                                                    <TableCell className="text-right w-24">
                                                                        <Button size="sm" onClick={() => addToCart(item)}>
                                                                            <Plus className="h-4 w-4 mr-2" /> Add
                                                                        </Button>
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </AccordionContent>
                                            </AccordionItem>
                                        ))}
                                    </Accordion>
                                </ScrollArea>
                            </CardContent>
                        </Card>
                    </div>
                    <div>
                        <Card className="sticky top-8">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <ShoppingCart className="h-5 w-5" />
                                    Your Indent Request
                                </CardTitle>
                                <CardDescription>
                                    {cart.length > 0 ? `You have ${cart.length} unique items in your request.` : 'Your cart is empty.'}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="max-h-96 overflow-y-auto pr-2">
                                {cart.length > 0 ? (
                                    <div className="space-y-4">
                                        {cart.map(item => (
                                            <div key={item.itemId} className="flex items-center justify-between">
                                                <div>
                                                    <p className="font-medium flex items-center gap-2">
                                                        {item.itemName}
                                                        {item.itemId.startsWith('other-') && <Badge variant="outline">Custom</Badge>}
                                                    </p>
                                                    <p className="text-sm text-muted-foreground">{item.unit}</p>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.itemId, item.quantity - 1)}><Minus className="h-4 w-4"/></Button>
                                                    <Input 
                                                        type="number" 
                                                        value={item.quantity}
                                                        onChange={(e) => updateQuantity(item.itemId, parseInt(e.target.value, 10) || 0)}
                                                        className="w-14 h-8 text-center"
                                                    />
                                                    <Button variant="outline" size="icon" className="h-7 w-7" onClick={() => updateQuantity(item.itemId, item.quantity + 1)}><Plus className="h-4 w-4"/></Button>
                                                    <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive" onClick={() => updateQuantity(item.itemId, 0)}><Trash2 className="h-4 w-4"/></Button>
                                                </div>
                                            </div>
                                        ))}
                                         <div className="space-y-2 pt-4 border-t">
                                            <Label htmlFor="order-notes">Notes for Admin (Optional)</Label>
                                            <Textarea 
                                                id="order-notes" 
                                                placeholder="e.g., Please provide 2-inch binding clips if available." 
                                                value={orderNotes}
                                                onChange={(e) => setOrderNotes(e.target.value)}
                                                rows={3}
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="text-center p-4 text-muted-foreground">Add items from the list to get started.</div>
                                )}
                            </CardContent>
                            {cart.length > 0 && (
                                <CardFooter className="flex-col gap-2 pt-4 border-t">
                                    {!canPlaceOrder && (
                                        <Badge variant="destructive" className="w-full justify-center text-center p-2">
                                            You can only place indent orders on Wednesdays and Thursdays.
                                        </Badge>
                                    )}
                                    <Button 
                                        className="w-full" 
                                        disabled={!canPlaceOrder || isSubmitting}
                                        onClick={handlePlaceOrder}
                                    >
                                        {isSubmitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : `Place Order (${cartTotalItems} items)`}
                                    </Button>
                                </CardFooter>
                            )}
                        </Card>
                    </div>
                </div>
            </TabsContent>
            <TabsContent value="order_history">
                 <Card>
                    <CardHeader>
                        <CardTitle>Your Order History</CardTitle>
                        <CardDescription>Track the status of your past and present indent requests.</CardDescription>
                    </CardHeader>
                    <CardContent>
                         {orders.length === 0 ? (
                            <div className="text-center text-muted-foreground p-8">
                                You have not placed any orders yet.
                            </div>
                        ) : (
                            <Accordion type="single" collapsible className="w-full space-y-2">
                                {orders.map(order => (
                                    <AccordionItem value={order.id} key={order.id} className="border rounded-lg bg-card">
                                        <AccordionTrigger className="p-4 hover:no-underline">
                                            <div className="flex justify-between items-center w-full">
                                                <div className="text-left">
                                                    <div className="font-semibold">{order.orderId}</div>
                                                    <div className="text-sm text-muted-foreground">
                                                        {format(order.createdAt, 'PPP')} &bull; {order.items.length} items
                                                    </div>
                                                </div>
                                                <Badge className={cn("mr-4 capitalize", statusColors[order.status])}>
                                                    {order.status.replace('-', ' ')}
                                                </Badge>
                                            </div>
                                        </AccordionTrigger>
                                        <AccordionContent className="p-4 pt-0">
                                            <OrderTimeline order={order} />
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        )}
                    </CardContent>
                </Card>
            </TabsContent>
        </Tabs>
        </>
    );
}
