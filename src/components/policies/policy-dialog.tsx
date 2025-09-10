
"use client";

import { useState, useEffect } from 'react';
import type { SchoolPolicy } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';
import { Switch } from '../ui/switch';

const policySchema = z.object({
    title: z.string().min(5, "Title must be at least 5 characters."),
    description: z.string().min(10, "Description must be at least 10 characters."),
    category: z.string().min(1, "Category is required."),
    iframeEmbedCode: z.string().min(1, "iFrame embed code is required."),
    visible: z.boolean(),
});

type PolicyFormData = z.infer<typeof policySchema>;

interface PolicyDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: PolicyFormData) => void;
    policy?: SchoolPolicy | null;
    categories: string[];
}

export function PolicyDialog({ isOpen, onClose, onSave, policy, categories }: PolicyDialogProps) {
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm<PolicyFormData>({
        resolver: zodResolver(policySchema),
        defaultValues: {
            title: policy?.title || "",
            description: policy?.description || "",
            category: policy?.category || "",
            iframeEmbedCode: policy?.iframeEmbedCode || "",
            visible: policy?.visible ?? true,
        },
    });

    useEffect(() => {
        form.reset({
            title: policy?.title || "",
            description: policy?.description || "",
            category: policy?.category || "",
            iframeEmbedCode: policy?.iframeEmbedCode || "",
            visible: policy?.visible ?? true,
        });
    }, [policy, form, isOpen]);

    const onSubmit = async (data: PolicyFormData) => {
        setIsSaving(true);
        await onSave(data);
        setIsSaving(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-lg">
                <DialogHeader>
                    <DialogTitle>{policy ? "Edit Policy" : "Create New Policy"}</DialogTitle>
                    <DialogDescription>
                        Fill in the policy details. The iframe code can be copied from your flipbook provider.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Title</FormLabel>
                                    <FormControl><Input placeholder="e.g., Assessment Policy" {...field} /></FormControl>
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
                                    <FormControl><Input placeholder="e.g., Academic" {...field} /></FormControl>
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
                                    <FormControl><Textarea placeholder="A short summary of the policy." {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="iframeEmbedCode"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>iFrame Embed Code</FormLabel>
                                    <FormControl><Textarea placeholder="<iframe ...></iframe>" {...field} rows={4} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="visible"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                <div className="space-y-0.5">
                                    <FormLabel>Visible to Users</FormLabel>
                                    <p className="text-sm text-muted-foreground">
                                        If turned off, this policy will be hidden from non-admins.
                                    </p>
                                </div>
                                <FormControl>
                                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                                </FormControl>
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {policy ? "Save Changes" : "Create Policy"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
