
"use client";

import { useState, useEffect } from 'react';
import type { StockItem, StockCategory, StockUnit, StockLocation } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';
import { getStockOptions } from '@/lib/stock-options';


const stockItemSchema = z.object({
  itemName: z.string().min(3, "Item name must be at least 3 characters."),
  unit: z.string().min(1, "Unit is required"),
  availableQuantity: z.coerce.number().min(0, "Quantity cannot be negative."),
  lowStockThreshold: z.coerce.number().min(0, "Threshold cannot be negative."),
  category: z.string().min(1, "Category is required"),
  location: z.string().min(1, "Location is required"),
});

type StockItemFormData = z.infer<typeof stockItemSchema>;

interface StockItemDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: Omit<StockItem, 'id' | 'createdAt' | 'lastUpdatedAt'>) => void;
    item?: StockItem | null;
}

export function StockItemDialog({ isOpen, onClose, onSave, item }: StockItemDialogProps) {
    const { user } = useAuth();
    const [options, setOptions] = useState<{ categories: string[], units: string[], locations: string[] }>({ categories: [], units: [], locations: [] });

     useEffect(() => {
        const fetchOptions = async () => {
            const [categories, units, locations] = await Promise.all([
                getStockOptions('category'),
                getStockOptions('unit'),
                getStockOptions('location'),
            ]);
            setOptions({ categories, units, locations });
        };
        fetchOptions();
    }, []);
    
    const form = useForm<StockItemFormData>({
        resolver: zodResolver(stockItemSchema),
        defaultValues: {
            itemName: item?.itemName || "",
            unit: item?.unit || (options.units.length > 0 ? options.units[0] : ""),
            availableQuantity: item?.availableQuantity || 0,
            lowStockThreshold: item?.lowStockThreshold || 10,
            category: item?.category || (options.categories.length > 0 ? options.categories[0] : ""),
            location: item?.location || (options.locations.length > 0 ? options.locations[0] : ""),
        },
    });

    useEffect(() => {
        form.reset({
            itemName: item?.itemName || "",
            unit: item?.unit || (options.units.length > 0 ? options.units[0] : ""),
            availableQuantity: item?.availableQuantity || 0,
            lowStockThreshold: item?.lowStockThreshold || 10,
            category: item?.category || (options.categories.length > 0 ? options.categories[0] : ""),
            location: item?.location || (options.locations.length > 0 ? options.locations[0] : ""),
        });
    }, [item, form, isOpen, options]);

    const onSubmit = async (data: StockItemFormData) => {
        if (!user) return;
        const finalData = {
            ...data,
            createdBy: item?.createdBy || user.id,
            lastUpdatedBy: user.id,
        };
        onSave(finalData as any);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>{item ? "Edit Stock Item" : "Add New Stock Item"}</DialogTitle>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField name="itemName" control={form.control} render={({field}) => (<FormItem><FormLabel>Item Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>)} />
                        <FormField name="location" control={form.control} render={({field}) => (<FormItem><FormLabel>Location</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent>{options.locations.map(l => <SelectItem key={l} value={l}>{l}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                        <div className="grid grid-cols-2 gap-4">
                             <FormField name="availableQuantity" control={form.control} render={({field}) => (<FormItem><FormLabel>Quantity</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                             <FormField name="lowStockThreshold" control={form.control} render={({field}) => (<FormItem><FormLabel>Low Stock At</FormLabel><FormControl><Input type="number" {...field} /></FormControl><FormMessage /></FormItem>)} />
                             <FormField name="unit" control={form.control} render={({field}) => (<FormItem><FormLabel>Unit</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue/></SelectTrigger></FormControl><SelectContent>{options.units.map(u => <SelectItem key={u} value={u}>{u}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                             <FormField name="category" control={form.control} render={({field}) => (<FormItem><FormLabel>Category</FormLabel><Select onValueChange={field.onChange} defaultValue={field.value}><FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl><SelectContent>{options.categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent></Select><FormMessage /></FormItem>)} />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} disabled={form.formState.isSubmitting}>Cancel</Button>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                {item ? "Save Changes" : "Add Item"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
