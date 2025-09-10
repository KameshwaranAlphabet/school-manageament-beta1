

"use client";

import type { StockItem, IndentOrder, User, IndentStatus, SpecialRequestStatus } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Package, AlertCircle, Calendar, Sparkles } from 'lucide-react';
import { useMemo } from 'react';
import { isThisMonth } from 'date-fns';
import { cn } from '@/lib/utils';


export type IndentFilter = {
    status?: IndentStatus;
    lowStock?: boolean;
}

interface IndentStatsProps {
    stock: StockItem[];
    orders: IndentOrder[];
    allUsers: User[];
    activeFilter: IndentFilter | null;
    specialRequestStatus: SpecialRequestStatus;
    onFilterChange: (filter: IndentFilter | null) => void;
    onLowStockClick: () => void;
    onMonthlyOrdersClick: () => void;
    onSpecialRequestClick: () => void;
}

const StatCard = ({ title, value, icon: Icon, onClick, isActive, isButton = false, isEnabled, subValue }: { title: string; value: number | string; icon: React.ElementType, onClick: () => void, isActive: boolean, isButton?: boolean, isEnabled?: boolean, subValue?: string }) => (
    <Card
        className={cn(
            "cursor-pointer transition-all hover:border-primary/50",
            isActive && "border-primary ring-2 ring-primary/50",
            isEnabled && "bg-green-500/10 border-green-500/50"
        )}
        onClick={onClick}
        role={isButton ? 'button' : 'group'}
    >
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">{title}</CardTitle>
            <Icon className={cn("h-4 w-4 text-muted-foreground", isEnabled && "text-green-600")} />
        </CardHeader>
        <CardContent>
            <div className="text-2xl font-bold">{value}</div>
            {subValue && <p className="text-xs text-muted-foreground">{subValue}</p>}
        </CardContent>
    </Card>
);


export function IndentStats({ stock, orders, activeFilter, specialRequestStatus, onFilterChange, onLowStockClick, onMonthlyOrdersClick, onSpecialRequestClick, allUsers }: IndentStatsProps) {
    
    const usersById = useMemo(() => new Map(allUsers.map(u => [u.id, u])), [allUsers]);

    const stats = useMemo(() => {
        const lowStockCount = stock.filter(s => s.availableQuantity < (s.lowStockThreshold || 10)).length;
        const totalItems = stock.reduce((acc, item) => acc + item.availableQuantity, 0);
        const ordersThisMonth = orders.filter(o => isThisMonth(new Date(o.createdAt))).length;
        
        return { lowStockCount, totalItems, ordersThisMonth };
    }, [stock, orders, usersById]);

    const isFilterActive = (filter: IndentFilter) => {
        if (!activeFilter) return false;
        return JSON.stringify(filter) === JSON.stringify(activeFilter);
    }
    
    const handleFilterClick = (filter: IndentFilter | null) => {
        if (filter && isFilterActive(filter)) {
            onFilterChange(null);
        } else {
            onFilterChange(filter);
        }
    }


    return (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Stock Items" value={stats.totalItems.toLocaleString()} icon={Package} onClick={() => handleFilterClick(null)} isActive={!activeFilter} />
            <StatCard title="Low Stock Alerts" value={stats.lowStockCount} icon={AlertCircle} onClick={onLowStockClick} isActive={false} isButton={true} />
            <StatCard title="Orders This Month" value={stats.ordersThisMonth} icon={Calendar} onClick={onMonthlyOrdersClick} isActive={false} isButton={true} />
            <StatCard 
                title="Special Requests" 
                value={specialRequestStatus.isEnabled ? "Enabled" : "Disabled"} 
                icon={Sparkles} 
                onClick={onSpecialRequestClick} 
                isActive={false} 
                isButton={true}
                isEnabled={specialRequestStatus.isEnabled}
            />
        </div>
    );
}
