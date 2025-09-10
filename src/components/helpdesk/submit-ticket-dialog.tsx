
"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2 } from 'lucide-react';
import type { TicketCategory } from '@/types';
import { useEffect } from 'react';

const ticketSchema = z.object({
    subject: z.string().min(10, "Subject must be at least 10 characters long."),
    category: z.custom<TicketCategory>(),
    description: z.string().min(20, "Please provide a detailed description (at least 20 characters)."),
});

type TicketFormData = z.infer<typeof ticketSchema>;

const categories: TicketCategory[] = ['Profile Change Request', 'Technical Support', 'General Inquiry'];

interface SubmitTicketDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSubmit: (data: TicketFormData) => Promise<void>;
    defaultSubject?: string;
}

export function SubmitTicketDialog({ isOpen, onClose, onSubmit, defaultSubject }: SubmitTicketDialogProps) {
    
    const form = useForm<TicketFormData>({
        resolver: zodResolver(ticketSchema),
        defaultValues: {
            subject: defaultSubject || "",
            category: defaultSubject ? 'Profile Change Request' : 'General Inquiry',
            description: "",
        },
    });
    
    useEffect(() => {
        if(isOpen) {
            form.reset({
                subject: defaultSubject || "",
                category: defaultSubject ? 'Profile Change Request' : 'General Inquiry',
                description: "",
            });
        }
    }, [isOpen, defaultSubject, form]);


    const handleFormSubmit = async (data: TicketFormData) => {
        await onSubmit(data);
    }

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>Submit a New Support Ticket</DialogTitle>
                    <DialogDescription>
                        Describe your issue below and our admin team will review it.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="subject"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Subject</FormLabel>
                                    <FormControl>
                                        <Input placeholder="e.g., Unable to login" {...field} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="category"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Category</FormLabel>
                                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                                        <FormControl>
                                            <SelectTrigger>
                                                <SelectValue placeholder="Select a category" />
                                            </SelectTrigger>
                                        </FormControl>
                                        <SelectContent>
                                            {categories.map(cat => <SelectItem key={cat} value={cat}>{cat}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                         <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Description</FormLabel>
                                    <FormControl>
                                        <Textarea placeholder="Please provide as much detail as possible..." {...field} rows={6} />
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} disabled={form.formState.isSubmitting}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={form.formState.isSubmitting}>
                                {form.formState.isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                Submit Ticket
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
