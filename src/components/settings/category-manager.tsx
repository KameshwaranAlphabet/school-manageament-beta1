
"use client";

import { useState, useEffect } from 'react';
import type { EventCategory } from '@/types';
import { getEventCategories, updateEventCategory, addEventCategory, deleteEventCategory } from '@/lib/event-categories';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Popover, PopoverContent, PopoverTrigger } from '../ui/popover';

export function CategoryManager() {
    const [categories, setCategories] = useState<EventCategory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newCategoryName, setNewCategoryName] = useState('');
    const { toast } = useToast();

    useEffect(() => {
        const fetchAndSetCategories = async () => {
            setIsLoading(true);
            const fetchedCategories = await getEventCategories();
            setCategories(fetchedCategories);
            setIsLoading(false);
        };
        fetchAndSetCategories();
    }, []);
    
    const refreshCategories = async () => {
        const updatedCategories = await getEventCategories();
        setCategories(updatedCategories);
    }

    const handleUpdateCategory = async (category: EventCategory) => {
        try {
            await updateEventCategory(category);
            await refreshCategories();
             toast({ title: "Category updated", description: `"${category.name}" has been saved.` });
        } catch (error) {
            toast({ variant: 'destructive', title: "Update failed" });
        }
    };

    const handleAddCategory = async () => {
        if (!newCategoryName.trim()) return;
        try {
            await addEventCategory({ name: newCategoryName, color: '#888888' });
            setNewCategoryName('');
            await refreshCategories();
            toast({ title: "Category added!", description: `"${newCategoryName}" has been created.` });
        } catch (error) {
            toast({ variant: 'destructive', title: "Add failed" });
        }
    };
    
    const handleDeleteCategory = async (categoryId: string) => {
        try {
            await deleteEventCategory(categoryId);
            await refreshCategories();
            toast({ title: "Category deleted" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Delete failed" });
        }
    }

    if (isLoading) {
        return <div className="flex justify-center items-center h-24"><Loader2 className="h-6 w-6 animate-spin" /></div>;
    }

    return (
        <div className="space-y-4">
            <div className="space-y-2">
                {categories.map(category => (
                    <div key={category.id} className="flex items-center gap-2 p-2 rounded-md border">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button
                                    variant="outline"
                                    className="h-8 w-8 p-0 border-2 border-border"
                                    style={{ backgroundColor: category.color }}
                                >
                                  <span className="sr-only">Pick a color for {category.name}</span>
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-auto p-0">
                                <ColorPicker color={category.color} onChange={(color) => handleUpdateCategory({ ...category, color })} />
                            </PopoverContent>
                        </Popover>

                        <Input
                            value={category.name}
                            onChange={(e) => {
                                const newName = e.target.value;
                                setCategories(cats => cats.map(c => c.id === category.id ? { ...c, name: newName } : c));
                            }}
                            onBlur={() => handleUpdateCategory(categories.find(c => c.id === category.id)!)}
                            className="flex-1"
                        />
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteCategory(category.id)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-2">
                <Input
                    placeholder="New category name..."
                    value={newCategoryName}
                    onChange={(e) => setNewCategoryName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddCategory()}
                />
                <Button onClick={handleAddCategory}>
                    <Plus className="mr-2 h-4 w-4" /> Add
                </Button>
            </div>
        </div>
    );
}

// A simple color picker component
function ColorPicker({ color, onChange }: { color: string, onChange: (color: string) => void }) {
    const colors = [
        '#ef4444', '#f97316', '#eab308', '#84cc16', '#22c55e', '#14b8a6', 
        '#06b6d4', '#3b82f6', '#8b5cf6', '#d946ef', '#ec4899', '#78716c'
    ];

    return (
        <div className="grid grid-cols-6 gap-2 p-2">
            {colors.map(c => (
                <button
                    key={c}
                    onClick={() => onChange(c)}
                    className="h-6 w-6 rounded-full border-2"
                    style={{ 
                        backgroundColor: c,
                        borderColor: color === c ? 'hsl(var(--primary))' : 'transparent'
                    }}
                />
            ))}
        </div>
    )
}
