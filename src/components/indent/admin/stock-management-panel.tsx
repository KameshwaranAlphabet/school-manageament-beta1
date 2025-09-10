

"use client";

import { useState, useEffect, useMemo } from 'react';
import type { StockItem } from '@/types';
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Edit, Trash2, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StockItemDialog } from './stock-item-dialog';
import { addStockItem, updateStockItem, deleteStockItem, getStockItems } from '@/lib/stock';
import { useToast } from '@/hooks/use-toast';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog';
import { Input } from '@/components/ui/input';


interface StockManagementPanelProps {
    initialStock: StockItem[];
    onStockUpdate: () => void;
}

const ITEMS_PER_PAGE = 50;

export function StockManagementPanel({ initialStock, onStockUpdate }: StockManagementPanelProps) {
    const [stock, setStock] = useState(initialStock);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedItem, setSelectedItem] = useState<StockItem | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const { toast } = useToast();

    useEffect(() => {
        setStock(initialStock);
        setCurrentPage(1); // Reset page when initial stock changes (due to filtering)
    }, [initialStock]);

    const handleOpenDialog = (item: StockItem | null = null) => {
        setSelectedItem(item);
        setIsDialogOpen(true);
    };

    const handleSaveItem = async (data: Omit<StockItem, 'id' | 'createdAt' | 'lastUpdatedAt'>) => {
        try {
            if (selectedItem) {
                await updateStockItem({ ...data, id: selectedItem.id, createdAt: selectedItem.createdAt, lastUpdatedAt: new Date() });
                toast({ title: 'Stock updated!', description: `${data.itemName} has been updated.`});
            } else {
                await addStockItem(data);
                toast({ title: 'Stock added!', description: `${data.itemName} has been added to inventory.`});
            }
            onStockUpdate();
        } catch (error) {
            toast({ variant: 'destructive', title: 'Save failed' });
        } finally {
            setIsDialogOpen(false);
        }
    };
    
    const handleDeleteItem = async (itemId: string) => {
        try {
            await deleteStockItem(itemId);
            toast({ title: "Item Deleted", description: "The stock item has been removed."});
            onStockUpdate();
        } catch (error) {
            toast({ variant: 'destructive', title: "Delete failed" });
        }
    }

    const filteredStock = useMemo(() => {
        if (!searchQuery) {
            return stock;
        }
        const lowercasedQuery = searchQuery.toLowerCase();
        return stock.filter(item => 
            item.itemName.toLowerCase().includes(lowercasedQuery) ||
            item.id.toLowerCase().includes(lowercasedQuery)
        );
    }, [stock, searchQuery]);

    useEffect(() => {
        setCurrentPage(1);
    }, [searchQuery]);

    const paginatedStock = useMemo(() => {
        const startIndex = (currentPage - 1) * ITEMS_PER_PAGE;
        const endIndex = startIndex + ITEMS_PER_PAGE;
        return filteredStock.slice(startIndex, endIndex);
    }, [filteredStock, currentPage]);

    const totalPages = Math.ceil(filteredStock.length / ITEMS_PER_PAGE);
    

    return (
         <>
            <Card className="flex flex-col">
                <CardHeader>
                     <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div>
                            <CardTitle>Stock Management</CardTitle>
                            <CardDescription>Add, update, and manage all stationery stock.</CardDescription>
                        </div>
                        <div className="flex gap-2 w-full sm:w-auto">
                            <Input 
                                placeholder="Search by name or ID..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="flex-1"
                            />
                            <Button onClick={() => handleOpenDialog()} className="flex-shrink-0"><Plus className="mr-2 h-4 w-4"/> Add Item</Button>
                        </div>
                    </div>
                </CardHeader>
                <CardContent className="flex-grow flex flex-col min-h-0">
                    <div className="rounded-md border flex-grow flex flex-col">
                        <div className="relative flex-grow overflow-auto">
                            <Table>
                                <TableHeader className="sticky top-0 bg-card z-10">
                                    <TableRow>
                                        <TableHead>Item ID</TableHead>
                                        <TableHead>Item Name</TableHead>
                                        <TableHead>Location</TableHead>
                                        <TableHead>Category</TableHead>
                                        <TableHead>Available Qty.</TableHead>
                                        <TableHead>Threshold</TableHead>
                                        <TableHead>Unit</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {paginatedStock.length > 0 ? paginatedStock.map(item => (
                                        <TableRow key={item.id}>
                                            <TableCell className="font-mono text-xs w-24 truncate">{item.id}</TableCell>
                                            <TableCell className="font-medium">{item.itemName}</TableCell>
                                            <TableCell className="text-muted-foreground">{item.location}</TableCell>
                                            <TableCell><Badge variant="outline">{item.category}</Badge></TableCell>
                                            <TableCell>
                                                <span className={cn(
                                                    item.availableQuantity < item.lowStockThreshold && 'text-destructive font-bold'
                                                )}>
                                                    {item.availableQuantity}
                                                </span>
                                            </TableCell>
                                            <TableCell>{item.lowStockThreshold}</TableCell>
                                            <TableCell>{item.unit}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="icon" onClick={() => handleOpenDialog(item)}><Edit className="h-4 w-4" /></Button>
                                                 <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon"><Trash2 className="h-4 w-4 text-destructive" /></Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>This will permanently delete this item from stock. This action cannot be undone.</AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDeleteItem(item.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow>
                                            <TableCell colSpan={8} className="h-24 text-center">
                                                No items found.
                                            </TableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </div>
                    </div>
                </CardContent>
                 <CardFooter className="flex items-center justify-between pt-4 border-t">
                    <div className="text-sm text-muted-foreground">
                        Showing <strong>{paginatedStock.length}</strong> of <strong>{filteredStock.length}</strong> items.
                    </div>
                    <div className="flex items-center gap-2">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                        >
                            <ChevronLeft className="h-4 w-4 mr-1" />
                            Previous
                        </Button>
                        <span className="text-sm font-medium">
                            Page {currentPage} of {totalPages}
                        </span>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                        >
                            Next
                             <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                    </div>
                </CardFooter>
            </Card>
            {isDialogOpen && (
                <StockItemDialog 
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    onSave={handleSaveItem}
                    item={selectedItem}
                />
            )}
         </>
    )
}
