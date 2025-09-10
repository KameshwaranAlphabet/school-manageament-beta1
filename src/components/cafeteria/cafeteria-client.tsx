
"use client";

import { useState, useTransition, useMemo, useEffect } from 'react';
import type { CafeteriaMenu } from '@/types';
import { useToast } from '@/hooks/use-toast';
import { addDays, subDays, format, startOfWeek, isToday, isSameDay } from 'date-fns';
import { getWeekMenu, updateMenu, deleteMenu, deleteAllCafeteriaData } from '@/lib/cafeteria';
import { CafeteriaControls } from './cafeteria-controls';
import { Card } from '@/components/ui/card';
import { DailyMenuCard } from './daily-menu-card';
import { MenuDialog } from './menu-dialog';
import { useAuth } from '@/hooks/use-auth';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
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
} from '@/components/ui/alert-dialog'
import { Button } from '../ui/button';
import { Trash } from 'lucide-react';

interface CafeteriaClientProps {
    initialMenu: CafeteriaMenu[];
}

export function CafeteriaClient({ initialMenu }: CafeteriaClientProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const [currentDate, setCurrentDate] = useState(new Date());
    const [menu, setMenu] = useState(initialMenu);
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [selectedDay, setSelectedDay] = useState<Date | null>(null);
    const [isPending, startTransition] = useTransition();

    const weekDays = useMemo(() => {
        const start = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
        return Array.from({ length: 5 }, (_, i) => addDays(start, i));
    }, [currentDate]);

    const todayTabValue = useMemo(() => {
        const today = new Date();
        const todayInWeek = weekDays.find(day => isToday(day));
        return todayInWeek ? format(todayInWeek, 'yyyy-MM-dd') : format(weekDays[0], 'yyyy-MM-dd');
    }, [weekDays]);

    const [activeTab, setActiveTab] = useState(todayTabValue);

     useEffect(() => {
        const newTodayTabValue = () => {
            const today = new Date();
            const todayInWeek = weekDays.find(day => isToday(day));
            return todayInWeek ? format(todayInWeek, 'yyyy-MM-dd') : format(weekDays[0], 'yyyy-MM-dd');
        }
        setActiveTab(newTodayTabValue());
    }, [weekDays]);

    const isAdmin = user?.role === 'admin';

    const fetchMenuForWeek = (date: Date) => {
        startTransition(async () => {
            const newMenu = await getWeekMenu(date);
            setMenu(newMenu);
        });
    };

    const handlePrevWeek = () => {
        const newDate = subDays(currentDate, 7);
        setCurrentDate(newDate);
        fetchMenuForWeek(newDate);
    };

    const handleNextWeek = () => {
        const newDate = addDays(currentDate, 7);
        setCurrentDate(newDate);
        fetchMenuForWeek(newDate);
    };

    const handleToday = () => {
        const newDate = new Date();
        setCurrentDate(newDate);
        fetchMenuForWeek(newDate);
    };
    
    const handleEdit = (date: Date) => {
        if (!isAdmin) return;
        setSelectedDay(date);
        setIsDialogOpen(true);
    };
    
    const handleDelete = async (date: Date) => {
        startTransition(async () => {
            try {
                await deleteMenu(date);
                const updatedMenu = await getWeekMenu(currentDate);
                setMenu(updatedMenu);
                toast({
                    title: "Menu Cleared",
                    description: "The menu for this day has been cleared.",
                });
            } catch (error) {
                 toast({
                    variant: "destructive",
                    title: "Delete Failed",
                    description: "Could not clear the menu. Please try again.",
                });
            }
        });
    }

    const handleSave = async (date: Date, meals: any) => { // 'any' because Meal type in dialog is slightly different
        startTransition(async () => {
            try {
                await updateMenu(date, meals);
                const updatedMenu = await getWeekMenu(currentDate);
                setMenu(updatedMenu);
                 toast({
                    title: "Menu Updated",
                    description: "The cafeteria menu has been successfully saved.",
                });
            } catch (error) {
                 toast({
                    variant: "destructive",
                    title: "Update Failed",
                    description: "Could not save the menu. Please try again.",
                });
            } finally {
                setIsDialogOpen(false);
            }
        });
    };

    const handleDeleteAllData = async () => {
        startTransition(async () => {
            try {
                await deleteAllCafeteriaData();
                setMenu([]); // Clear menu in the client
                toast({
                    title: "All Data Deleted",
                    description: "All cafeteria menu data has been successfully removed.",
                });
            } catch (error) {
                 toast({
                    variant: "destructive",
                    title: "Deletion Failed",
                    description: "Could not delete all cafeteria data. Please try again.",
                });
            }
        });
    }

    const menuByDay = useMemo(() => {
        const map = new Map<string, CafeteriaMenu>();
        menu.forEach(m => map.set(format(m.date, 'yyyy-MM-dd'), m));
        return map;
    }, [menu]);

    return (
        <>
            <CafeteriaControls 
                currentDate={currentDate}
                onPrevWeek={handlePrevWeek}
                onNextWeek={handleNextWeek}
                onToday={handleToday}
                isPending={isPending}
                isAdmin={isAdmin}
                onDeleteAll={handleDeleteAllData}
            />
            <Card className="shadow-2xl mt-6">
                <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-5 h-auto p-1">
                        {weekDays.map(day => {
                             const dayKey = format(day, 'yyyy-MM-dd');
                             return (
                                <TabsTrigger 
                                    key={dayKey} 
                                    value={dayKey}
                                    className={cn(
                                        "flex-col h-full py-2",
                                        isToday(day) && "ring-2 ring-primary/50"
                                    )}
                                >
                                    <span className="font-semibold text-base">{format(day, 'eee')}</span>
                                    <span className="text-muted-foreground">{format(day, 'd')}</span>
                                </TabsTrigger>
                             )
                        })}
                    </TabsList>
                    {weekDays.map(day => {
                        const dayKey = format(day, 'yyyy-MM-dd');
                        return (
                            <DailyMenuCard
                                key={dayKey}
                                value={dayKey}
                                date={day}
                                menu={menuByDay.get(dayKey)}
                                isAdmin={isAdmin}
                                onEdit={handleEdit}
                                onDelete={handleDelete}
                            />
                        )
_                    })}
                </Tabs>
            </Card>

            {selectedDay && (
                <MenuDialog
                    isOpen={isDialogOpen}
                    onClose={() => setIsDialogOpen(false)}
                    onSave={handleSave}
                    date={selectedDay}
                    menu={menu.find(m => m.date.getTime() === selectedDay.getTime())}
                    isSaving={isPending}
                />
            )}
        </>
    );
}
