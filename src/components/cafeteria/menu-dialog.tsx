

"use client";

import { useEffect, useState } from 'react';
import type { CafeteriaMenu, Meal, MealType } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { format } from 'date-fns';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { IconPicker } from './icon-picker';
import { ScrollArea } from '../ui/scroll-area';
import { useToast } from '@/hooks/use-toast';

const mealSchema = z.object({
    id: z.string().optional(),
    type: z.string().min(1, 'Meal type is required.'),
    description: z.string().min(1, 'Description is required.'),
    icon: z.string(),
});

const menuSchema = z.object({
  meals: z.array(mealSchema),
});

type MenuFormData = z.infer<typeof menuSchema>;

interface MenuDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (date: Date, meals: Omit<Meal, 'id'>[]) => void;
    date: Date;
    menu?: CafeteriaMenu;
    isSaving?: boolean;
}

export function MenuDialog({ isOpen, onClose, onSave, date, menu, isSaving }: MenuDialogProps) {
    const { toast } = useToast();
    
    const form = useForm<MenuFormData>({
        resolver: zodResolver(menuSchema),
        defaultValues: {
            meals: menu?.meals || [],
        },
    });

    const { fields, append, remove, replace } = useFieldArray({
        control: form.control,
        name: "meals"
    });

     useEffect(() => {
        if (isOpen) {
            form.reset({
                meals: menu?.meals?.length ? menu.meals : [
                    { type: 'Morning Snack', description: '', icon: 'croissant' },
                    { type: 'Lunch', description: '', icon: 'lunch-box' },
                ],
            });
        }
    }, [menu, form, isOpen]);

    const onSubmit = (data: MenuFormData) => {
        onSave(date, data.meals);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Edit Menu for {format(date, 'eeee, do MMMM')}</DialogTitle>
                    <DialogDescription>
                        Add, edit, or remove meals for the selected day.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <ScrollArea className="h-96 pr-4">
                            <div className="space-y-6">
                                {fields.map((field, index) => (
                                    <div key={field.id} className="space-y-4 rounded-md border p-4 relative">
                                         <div className="grid grid-cols-2 gap-4">
                                            <FormField
                                                control={form.control}
                                                name={`meals.${index}.type`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Meal Type</FormLabel>
                                                        <FormControl>
                                                            <Input placeholder="e.g., Lunch" {...field} />
                                                        </FormControl>
                                                        <FormMessage />
                                                    </FormItem>
                                                )}
                                            />
                                            <FormField
                                                control={form.control}
                                                name={`meals.${index}.icon`}
                                                render={({ field }) => (
                                                    <FormItem>
                                                        <FormLabel>Icon</FormLabel>
                                                        <FormControl>
                                                            <IconPicker selectedIcon={field.value} onSelect={field.onChange} />
                                                        </FormControl>
                                                    </FormItem>
                                                )}
                                            />
                                        </div>
                                        <FormField
                                            control={form.control}
                                            name={`meals.${index}.description`}
                                            render={({ field }) => (
                                                <FormItem>
                                                    <FormLabel>Description</FormLabel>
                                                    <FormControl>
                                                        <Textarea placeholder="e.g., Apple slices and crackers" {...field} />
                                                    </FormControl>
                                                    <FormMessage />
                                                </FormItem>
                                            )}
                                        />
                                        <Button 
                                            type="button"
                                            variant="ghost" 
                                            size="icon"
                                            onClick={() => remove(index)}
                                            className="absolute top-2 right-2 text-muted-foreground hover:text-destructive"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}
                            </div>
                        </ScrollArea>
                        <div className="flex justify-between items-center">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => append({ type: '', description: '', icon: 'salad' })}
                                className="w-auto"
                            >
                                <Plus className="mr-2 h-4 w-4" /> Add Meal
                            </Button>
                        </div>
                        <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Save Menu
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
