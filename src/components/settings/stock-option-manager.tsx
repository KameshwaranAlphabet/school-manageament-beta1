
"use client";

import { useState, useEffect } from 'react';
import { getStockOptions, addStockOption, deleteStockOption } from '@/lib/stock-options';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

type OptionType = 'category' | 'unit' | 'location';

interface StockOptionManagerProps {
    optionType: OptionType;
}

export function StockOptionManager({ optionType }: StockOptionManagerProps) {
    const [options, setOptions] = useState<string[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [newItem, setNewItem] = useState('');
    const { toast } = useToast();

    const fetchOptions = async () => {
        setIsLoading(true);
        const fetchedOptions = await getStockOptions(optionType);
        setOptions(fetchedOptions);
        setIsLoading(false);
    };

    useEffect(() => {
        fetchOptions();
    }, [optionType]);
    
    const handleAddItem = async () => {
        if (!newItem.trim()) return;
        try {
            await addStockOption(optionType, newItem);
            setNewItem('');
            await fetchOptions();
            toast({ title: "Option added!", description: `"${newItem}" has been added to ${optionType}s.` });
        } catch (error) {
            toast({ variant: 'destructive', title: "Add failed" });
        }
    };
    
    const handleDeleteItem = async (item: string) => {
        try {
            await deleteStockOption(optionType, item);
            await fetchOptions();
            toast({ title: "Option deleted" });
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
                {options.map(option => (
                    <div key={option} className="flex items-center gap-2 p-2 rounded-md border">
                        <span className="flex-1 text-sm">{option}</span>
                        <Button variant="ghost" size="icon" onClick={() => handleDeleteItem(option)}>
                            <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                    </div>
                ))}
            </div>
            <div className="flex items-center gap-2">
                <Input
                    placeholder={`New ${optionType}...`}
                    value={newItem}
                    onChange={(e) => setNewItem(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleAddItem()}
                />
                <Button onClick={handleAddItem}>
                    <Plus className="mr-2 h-4 w-4" /> Add
                </Button>
            </div>
        </div>
    );
}
