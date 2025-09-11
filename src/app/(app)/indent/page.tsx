
"use client";

import { Suspense, useEffect, useState } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { getStockItems } from '@/lib/stock';
import { getIndentOrders } from '@/lib/indents';
import { getUsers } from '@/lib/users';
import { IndentClient } from '@/components/indent/indent-client';
import { Loader2 } from 'lucide-react';
import type { IndentOrder, StockItem, User } from '@/types';

export default function IndentPage() {
    const { user } = useAuth();
    const [stock, setStock] = useState<StockItem[]>([]);
    const [orders, setOrders] = useState<IndentOrder[]>([]);
    const [users, setUsers] = useState<User[]>([]);

    useEffect(() => {
        if (user) {
            async function fetchData() {
                const [stockData, orderData, userData] = await Promise.all([
                    getStockItems(),
                    getIndentOrders(),
                    getUsers(user),
                ]);
                setStock(stockData);
                setOrders(orderData);
                setUsers(userData);
            }
            fetchData();
        }
    }, [user]);


    return (
        <div className="p-4 md:p-8">
            <div className="mb-6">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Indent Management</h1>
                <p className="text-lg text-muted-foreground mt-1">
                    Manage stock, place requests, and track fulfillment.
                </p>
            </div>
             <Suspense fallback={<div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
                <IndentClient 
                    initialStock={stock}
                    initialOrders={orders}
                    allUsers={users}
                />
            </Suspense>
        </div>
    );
}
