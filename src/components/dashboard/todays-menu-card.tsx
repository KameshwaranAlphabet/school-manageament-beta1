
import Link from 'next/link';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { CafeteriaMenu } from '@/types';
import { Salad, Apple, Sandwich, Soup, Utensils, UtensilsCrossed } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
    apple: Apple,
    sandwich: Sandwich,
    salad: Salad,
    soup: Soup,
    'pizza-slice': Utensils,
    cookie: Utensils,
    'milk-carton': Utensils,
    'juice-box': Utensils,
    croissant: Utensils,
    'lunch-box': Utensils,
    taco: Utensils,
    cupcake: Utensils,
    default: Utensils,
};

interface TodaysMenuCardProps {
    menu: CafeteriaMenu | null;
}

export function TodaysMenuCard({ menu }: TodaysMenuCardProps) {

    const getIcon = (iconName: string) => {
        return iconMap[iconName] || iconMap.default;
    }

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <Salad className="h-5 w-5 text-primary" />
                    Today's Menu
                </CardTitle>
                <CardDescription>A taste of what's cooking today.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow space-y-4">
                {menu && menu.meals.length > 0 ? (
                    menu.meals.map(meal => {
                         const Icon = getIcon(meal.icon);
                         return (
                            <div key={meal.type} className="space-y-1">
                                <h4 className="font-semibold flex items-center gap-2 text-primary">
                                     <Icon className="h-5 w-5" />
                                    {meal.type}
                                </h4>
                                <p className="text-sm text-muted-foreground pl-7 truncate">{meal.description}</p>
                            </div>
                        )
                    })
                ) : (
                    <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-full rounded-lg border-2 border-dashed bg-muted/50 p-6">
                        <UtensilsCrossed className="h-8 w-8 text-muted-foreground/50 mb-2" />
                        <p className="font-semibold">The menu for today hasn't been posted yet.</p>
                    </div>
                )}
            </CardContent>
            <CardFooter className="pt-0">
                 <Button asChild className="w-full">
                    <Link href="/cafeteria">View Full Week Menu</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
