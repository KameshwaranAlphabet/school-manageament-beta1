
"use client";

import type { SchoolPolicy } from '@/types';
import { Button } from '@/components/ui/button';
import { Eye, Edit, Trash2, EyeOff } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { cn } from '@/lib/utils';

interface PolicyListProps {
    policies: SchoolPolicy[];
    onView: (policy: SchoolPolicy) => void;
    onEdit?: (policy: SchoolPolicy) => void;
    onDelete?: (policyId: string) => void;
    isAdmin: boolean;
}

export function PolicyList({ policies, onView, onEdit, onDelete, isAdmin }: PolicyListProps) {
    return (
        <div className="space-y-4">
            {policies.map(policy => (
                <div key={policy.id} className={cn(
                    "flex flex-col md:flex-row items-start md:items-center justify-between p-4 rounded-lg border gap-4",
                    !policy.visible && "bg-muted/50 border-dashed"
                    )}>
                    <div className="flex-1">
                        <div className="flex items-center gap-2">
                             {!policy.visible && <EyeOff className="h-4 w-4 text-muted-foreground" />}
                             <h3 className="font-semibold">{policy.title}</h3>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                            {policy.description}
                        </p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        <Button variant="outline" size="sm" onClick={() => onView(policy)}>
                            <Eye className="mr-2 h-4 w-4" />
                            View
                        </Button>
                        {isAdmin && onEdit && onDelete && (
                            <>
                                <Button variant="ghost" size="sm" onClick={() => onEdit(policy)}>
                                    <Edit className="mr-2 h-4 w-4" />
                                    Edit
                                </Button>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive">
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete the policy.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => onDelete(policy.id)} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
