"use client";

import { useState, useEffect } from 'react';
import type { SchoolClass, User, Department } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Loader2 } from 'lucide-react';

const departments: Department[] = ["EYP - PC", "EYP - SMC", "PYP", "MYP", "DP"];

const classSchema = z.object({
    name: z.string().min(3, "Class name must be at least 3 characters."),
    description: z.string().optional(),
    department: z.custom<Department>(),
    teacherId: z.string().nullable(),
    studentIds: z.array(z.string()),
});

type ClassFormData = z.infer<typeof classSchema>;

interface ClassDialogProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: ClassFormData) => void;
    classData?: SchoolClass | null;
    teachers: User[];
    students: User[];
}

export function ClassDialog({ isOpen, onClose, onSave, classData, teachers, students }: ClassDialogProps) {
    const [isSaving, setIsSaving] = useState(false);

    const form = useForm<ClassFormData>({
        resolver: zodResolver(classSchema),
        defaultValues: {
            name: classData?.name || "",
            description: classData?.description || "",
            department: classData?.department || "PYP",
            teacherId: classData?.teacherId || null,
            studentIds: classData?.studentIds || [],
        },
    });

    useEffect(() => {
        form.reset({
            name: classData?.name || "",
            description: classData?.description || "",
            department: classData?.department || "PYP",
            teacherId: classData?.teacherId || null,
            studentIds: classData?.studentIds || [],
        });
    }, [classData, form]);

    const onSubmit = async (data: ClassFormData) => {
        setIsSaving(true);
        await onSave(data);
        setIsSaving(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle>{classData ? "Edit Class" : "Create New Class"}</DialogTitle>
                    <DialogDescription>
                        Fill in the class details and assign teachers and students.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-4">
                                <FormField
                                    control={form.control}
                                    name="name"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Class Name</FormLabel>
                                            <FormControl><Input placeholder="e.g., Grade 10 Math" {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                 <FormField
                                    control={form.control}
                                    name="department"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Department</FormLabel>
                                             <Select onValueChange={field.onChange} defaultValue={field.value}>
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a department" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    {departments.map(dep => (
                                                        <SelectItem key={dep} value={dep}>{dep}</SelectItem>
                                                    ))}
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
                                            <FormControl><Textarea placeholder="A brief description of the class." {...field} /></FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                <FormField
                                    control={form.control}
                                    name="teacherId"
                                    render={({ field }) => (
                                        <FormItem>
                                            <FormLabel>Teacher</FormLabel>
                                            <Select 
                                                onValueChange={(value) => field.onChange(value === 'unassigned' ? null : value)} 
                                                value={field.value || 'unassigned'}
                                            >
                                                <FormControl>
                                                    <SelectTrigger>
                                                        <SelectValue placeholder="Select a teacher" />
                                                    </SelectTrigger>
                                                </FormControl>
                                                <SelectContent>
                                                    <SelectItem value="unassigned">No teacher assigned</SelectItem>
                                                    {teachers.map(teacher => (
                                                        <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                                                    ))}
                                                </SelectContent>
                                            </Select>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <FormField
                                control={form.control}
                                name="studentIds"
                                render={({ field }) => (
                                    <FormItem>
                                        <FormLabel>Students</FormLabel>
                                        <FormControl>
                                            <ScrollArea className="h-72 w-full rounded-md border p-4">
                                                <div className="space-y-2">
                                                    {students.map(student => (
                                                        <div key={student.id} className="flex items-center space-x-2">
                                                            <Checkbox
                                                                id={`student-${student.id}`}
                                                                checked={field.value.includes(student.id)}
                                                                onCheckedChange={(checked) => {
                                                                    return checked
                                                                        ? field.onChange([...field.value, student.id])
                                                                        : field.onChange(field.value.filter(id => id !== student.id));
                                                                }}
                                                            />
                                                            <Label htmlFor={`student-${student.id}`} className="font-normal">{student.name}</Label>
                                                        </div>
                                                    ))}
                                                </div>
                                            </ScrollArea>
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )}
                            />
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={onClose} disabled={isSaving}>
                                Cancel
                            </Button>
                            <Button type="submit" disabled={isSaving}>
                                {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                                {classData ? "Save Changes" : "Create Class"}
                            </Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}
