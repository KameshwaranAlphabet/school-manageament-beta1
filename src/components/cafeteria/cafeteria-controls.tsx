
"use client";

import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Loader2, CalendarIcon, Trash } from "lucide-react";
import { format, startOfWeek, addDays } from "date-fns";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface CafeteriaControlsProps {
    currentDate: Date;
    onPrevWeek: () => void;
    onNextWeek: () => void;
    onToday: () => void;
    isPending: boolean;
    isAdmin: boolean;
    onDeleteAll: () => void;
}

export function CafeteriaControls({
    currentDate,
    onPrevWeek,
    onNextWeek,
    onToday,
    isPending,
    isAdmin,
    onDeleteAll
}: CafeteriaControlsProps) {
    const start = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
    const end = addDays(start, 4);

    return (
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-1 rounded-md border p-1 bg-card">
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={onPrevWeek}>
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button variant="ghost" className="h-8 w-64 text-base font-semibold">
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(start, "MMM d")} - {format(end, "MMM d, yyyy")}
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" onClick={onNextWeek}>
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
            <div className="flex items-center gap-2">
                {isPending && <Loader2 className="h-5 w-5 animate-spin" />}
                <Button variant="outline" onClick={onToday}>Today</Button>
                 {isAdmin && (
                    <AlertDialog>
                        <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                                <Trash className="mr-2 h-4 w-4" />
                                Delete All Data
                            </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete ALL cafeteria menu data from the database.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={onDeleteAll} className="bg-destructive hover:bg-destructive/90">
                                    Yes, delete everything
                                </AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                    </AlertDialog>
                )}
            </div>
        </div>
    );
}
