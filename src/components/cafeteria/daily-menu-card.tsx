
"use client";

import type { CafeteriaMenu } from '@/types';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Pencil, Trash2, Soup, Sandwich, Apple, Cookie, Utensils, UtensilsCrossed } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { TabsContent } from '../ui/tabs';
import Image from 'next/image';

interface DailyMenuCardProps {
    value: string;
    date: Date;
    menu?: CafeteriaMenu;
    isAdmin: boolean;
    onEdit: (date: Date) => void;
    onDelete: (date: Date) => void;
}

const iconMap: Record<string, React.ElementType> = {
    soup: Soup,
    sandwich: Sandwich,
    apple: Apple,
    cookie: Cookie,
    croissant: Utensils,
    'lunch-box': Utensils,
    salad: Utensils,
    'pizza-slice': Utensils,
    'milk-carton': Utensils,
    'juice-box': Utensils,
    taco: Utensils,
    cupcake: Utensils,
    default: Utensils,
};

export function DailyMenuCard({ value, date, menu, isAdmin, onEdit, onDelete }: DailyMenuCardProps) {
    const hasMeals = menu && menu.meals.length > 0;

    return (
        <TabsContent value={value} className="transition-all duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 md:p-8">
                <div className="relative aspect-square lg:aspect-auto rounded-lg overflow-hidden shadow-lg">
                     <Image
                        src="https://img.freepik.com/free-vector/coffee-shop-interior-design-modern-cafe-bar_107791-30557.jpg?semt=ais_hybrid&w=740&q=80"
                        alt="A cozy and modern cafeteria"
                        fill
                        className="object-cover"
                        data-ai-hint="modern cafeteria"
                        priority
                    />
                    <div className="absolute inset-0 bg-black/40" />
                    <div className="absolute bottom-0 left-0 p-6">
                         <h2 className="text-3xl font-bold text-white shadow-2xl">{format(date, 'eeee')}</h2>
                         <p className="text-lg text-white/90 shadow-lg">{format(date, 'do MMMM, yyyy')}</p>
                    </div>
                </div>

                <div className="flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <h3 className="text-2xl font-bold tracking-tight">What's Cooking?</h3>
                        {isAdmin && (
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => onEdit(date)}>
                                    <Pencil className="mr-2 h-4 w-4" />
                                    {hasMeals ? "Edit Menu" : "Add Menu"}
                                </Button>
                                {hasMeals && (
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                                <Button variant="destructive" size="sm" >
                                                <Trash2 className="mr-2 h-4 w-4" />
                                                Clear
                                            </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This will clear the menu for this day. You can add a new one later.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => onDelete(date)} className="bg-destructive hover:bg-destructive/90">
                                                    Clear Menu
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                )}
                            </div>
                        )}
                    </div>
                     <div className="flex-grow space-y-6">
                        {hasMeals ? (
                            menu.meals.map(meal => {
                                const Icon = iconMap[meal.icon] || iconMap.default;
                                return (
                                    <div key={meal.id} className="flex items-start gap-4">
                                        <div className="p-3 rounded-full bg-primary/10 text-primary">
                                            <Icon className="h-6 w-6" />
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-lg">{meal.type}</h4>
                                            <p className="text-muted-foreground">{meal.description}</p>
                                        </div>
                                    </div>
                                )
                            })
                        ) : (
                            <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full rounded-lg border-2 border-dashed bg-muted/50 p-8">
                                <UtensilsCrossed className="h-10 w-10 text-muted-foreground/50 mb-4" />
                                <p className="font-semibold">No menu has been set for this day.</p>
                                {isAdmin && <p className="text-sm">Admins can click 'Add Menu' to create one.</p>}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </TabsContent>
    );
}
