
"use client";

import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Apple, Sandwich, Salad, Soup, Pizza, Cookie, Milk, GlassWater, Croissant, Box, Utensils } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const mealIcons: { name: string, icon: LucideIcon }[] = [
    { name: 'apple', icon: Apple },
    { name: 'sandwich', icon: Sandwich },
    { name: 'salad', icon: Salad },
    { name: 'soup', icon: Soup },
    { name: 'pizza-slice', icon: Pizza },
    { name: 'cookie', icon: Cookie },
    { name: 'milk-carton', icon: Milk },
    { name: 'juice-box', icon: GlassWater },
    { name: 'croissant', icon: Croissant },
    { name: 'lunch-box', icon: Box },
    { name: 'taco', icon: Utensils },
    { name: 'cupcake', icon: Utensils },
];

interface IconPickerProps {
    selectedIcon: string;
    onSelect: (iconName: string) => void;
}

export function IconPicker({ selectedIcon, onSelect }: IconPickerProps) {
    const SelectedIconComponent = mealIcons.find(icon => icon.name === selectedIcon)?.icon || Utensils;
    
    return (
        <Popover>
            <PopoverTrigger asChild>
                <Button variant="outline" className="w-full justify-start gap-4">
                     <SelectedIconComponent className="h-5 w-5" />
                    <span>{selectedIcon.replace(/-/g, ' ')}</span>
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-2">
                <div className="grid grid-cols-6 gap-2">
                    {mealIcons.map(({ name, icon: IconComponent }) => (
                        <Button
                            key={name}
                            variant="ghost"
                            size="icon"
                            className={cn("h-10 w-10", selectedIcon === name && "bg-accent border")}
                            onClick={() => onSelect(name)}
                        >
                            <IconComponent className="h-5 w-5" />
                        </Button>
                    ))}
                </div>
            </PopoverContent>
        </Popover>
    );
}
