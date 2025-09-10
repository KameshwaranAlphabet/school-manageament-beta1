
"use client";

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { addAnnouncement } from '@/lib/announcements';
import { useAuth } from '@/hooks/use-auth';
import { Loader2 } from 'lucide-react';
import { memo, useState, useEffect, useMemo } from 'react';
import type { AnnouncementTargetType, AnnouncementCategory, SchoolClass, Department } from '@/types';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/components/ui/command"
import { Check, ChevronsUpDown, X } from "lucide-react"
import { cn } from '@/lib/utils';
import { Badge } from '../ui/badge';


const announcementSchema = z.object({
    title: z.string().min(5, { message: "Title must be at least 5 characters." }),
    content: z.string().min(10, { message: "Content must be at least 10 characters." }),
    targetType: z.custom<AnnouncementTargetType>(),
    targetValues: z.array(z.string()).optional(),
    category: z.custom<AnnouncementCategory>(),
});


type AnnouncementFormData = z.infer<typeof announcementSchema>;

interface PostAnnouncementFormProps {
    onAnnouncementPosted: () => void;
    classes: SchoolClass[];
}

const targetTypes: { value: AnnouncementTargetType, label: string }[] = [
    { value: 'school', label: 'School-wide' },
    { value: 'staff', label: 'Staff Only' },
    { value: 'grade', label: 'Specific Grade(s)'},
    { value: 'department', label: 'Specific Department(s)'},
];

const categories: AnnouncementCategory[] = ["Academics", "Sports", "Events", "General", "IT"];

function PostAnnouncementFormComponent({ onAnnouncementPosted, classes }: PostAnnouncementFormProps) {
    const { toast } = useToast();
    const { user } = useAuth();
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [open, setOpen] = useState(false)

    const form = useForm<AnnouncementFormData>({
        resolver: zodResolver(announcementSchema),
        defaultValues: {
            title: "",
            content: "",
            targetType: "school",
            targetValues: [],
            category: "General",
        },
    });

    const targetType = form.watch('targetType');

    const { availableGrades, availableDepartments } = useMemo(() => {
        const uniqueGrades = [...new Set(classes.map(c => c.grade).filter(Boolean))] as string[];
        const uniqueDepartments = [...new Set(classes.map(c => c.department).filter(Boolean))] as Department[];
        return {
            availableGrades: uniqueGrades.sort(),
            availableDepartments: uniqueDepartments.sort()
        };
    }, [classes]);

    useEffect(() => {
        // Reset targetValues when targetType changes
        form.setValue('targetValues', []);
    }, [targetType, form]);

    const onSubmit = async (data: AnnouncementFormData) => {
        if (!user) {
            toast({ variant: 'destructive', title: 'Error', description: 'You must be logged in to post an announcement.' });
            return;
        }
        if ((data.targetType === 'grade' || data.targetType === 'department') && (!data.targetValues || data.targetValues.length === 0)) {
            form.setError('targetValues', { type: 'manual', message: 'Please select at least one value.' });
            return;
        }

        setIsSubmitting(true);
        try {
            const announcementData = {
                title: data.title,
                content: data.content,
                author: user.name,
                authorAvatar: user.avatarUrl,
                targetType: data.targetType,
                targetValues: data.targetType === 'school' || data.targetType === 'staff' ? undefined : data.targetValues,
                category: data.category,
            };

            await addAnnouncement(announcementData);
            toast({
                title: 'Announcement Posted!',
                description: 'Your announcement is now live for the selected audience.',
            });
            form.reset();
            onAnnouncementPosted();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Failed to post',
                description: 'Could not post announcement. Please try again.',
            });
        } finally {
            setIsSubmitting(false);
        }
    };
    
    const options = targetType === 'grade' ? availableGrades : availableDepartments;

    return (
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4" data-testid="post-announcement-form">
                <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                                <Input placeholder="e.g., School Re-opening Date" {...field} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                 <FormField
                    control={form.control}
                    name="targetType"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Target Audience</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select audience" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {targetTypes.map(t => <SelectItem key={t.value} value={t.value}>{t.label}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                
                {(targetType === 'grade' || targetType === 'department') && (
                     <FormField
                        control={form.control}
                        name="targetValues"
                        render={({ field }) => (
                           <FormItem>
                               <FormLabel>{targetType === 'grade' ? 'Select Grade(s)' : 'Select Department(s)'}</FormLabel>
                                <Popover open={open} onOpenChange={setOpen}>
                                <PopoverTrigger asChild>
                                    <FormControl>
                                        <Button variant="outline" role="combobox" className="w-full justify-between h-auto">
                                            <div className="flex gap-1 flex-wrap">
                                            {field.value && field.value.length > 0 ? field.value.map((value) => (
                                                 <Badge key={value} variant="secondary" className="mr-1">
                                                    {value}
                                                    <button
                                                        className="ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
                                                        onKeyDown={(e) => { if (e.key === "Enter") { field.onChange(field.value?.filter((v) => v !== value)); } }}
                                                        onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
                                                        onClick={() => field.onChange(field.value?.filter((v) => v !== value))}
                                                    >
                                                         <X className="h-3 w-3 text-muted-foreground hover:text-foreground" />
                                                    </button>
                                                </Badge>
                                            )) : `Select ${targetType}...`}
                                            </div>
                                            <ChevronsUpDown className="h-4 w-4 shrink-0 opacity-50" />
                                        </Button>
                                    </FormControl>
                                </PopoverTrigger>
                                <PopoverContent className="w-[--radix-popover-trigger-width] p-0">
                                    <Command>
                                    <CommandInput placeholder={`Search ${targetType}...`} />
                                    <CommandList>
                                        <CommandEmpty>No results found.</CommandEmpty>
                                        <CommandGroup>
                                        {options.map((option) => {
                                            const isSelected = field.value?.includes(option);
                                            return (
                                                <CommandItem
                                                    key={option}
                                                    onSelect={() => {
                                                         if (isSelected) {
                                                            field.onChange(field.value?.filter((v) => v !== option))
                                                        } else {
                                                            field.onChange([...(field.value || []), option])
                                                        }
                                                    }}
                                                >
                                                    <Check className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0" )}/>
                                                    {option}
                                                </CommandItem>
                                            )
                                        })}
                                        </CommandGroup>
                                    </CommandList>
                                    </Command>
                                </PopoverContent>
                                </Popover>
                               <FormMessage />
                           </FormItem>
                        )}
                    />
                )}

                 <FormField
                    control={form.control}
                    name="category"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl><SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger></FormControl>
                                <SelectContent>
                                    {categories.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                </SelectContent>
                            </Select>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <FormField
                    control={form.control}
                    name="content"
                    render={({ field }) => (
                        <FormItem>
                            <FormLabel>Content</FormLabel>
                            <FormControl>
                                <Textarea placeholder="Write the full announcement here..." {...field} rows={5} />
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )}
                />
                <Button type="submit" disabled={isSubmitting}>
                     {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Post Announcement
                </Button>
            </form>
        </Form>
    );
}

export const PostAnnouncementForm = memo(PostAnnouncementFormComponent);
