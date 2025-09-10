
"use client";

import type { StockItem, IndentOrder, User } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { IndentAdminDashboard } from './admin/indent-admin-dashboard';
import { TeacherStockView } from './teacher/teacher-stock-view';
import { getIndentOrders } from '@/lib/indents';
import { useEffect, useState } from 'react';

interface IndentClientProps {
    initialStock: StockItem[];
    initialOrders: IndentOrder[];
    allUsers: User[];
}

export function IndentClient({ initialStock, initialOrders, allUsers }: IndentClientProps) {
    const { user } = useAuth();
    const [orders, setOrders] = useState(initialOrders);

    const refreshOrders = async () => {
        const freshOrders = await getIndentOrders();
        setOrders(freshOrders);
    }
    
    if (!user) {
        return <div>Loading...</div>; // or a proper loader
    }

    switch (user.role) {
        case 'indent-admin':
        case 'admin':
            return <IndentAdminDashboard 
                        initialStock={initialStock} 
                        initialOrders={orders} 
                        allUsers={allUsers}
                    />;
        case 'staff': // Assuming 'staff' role is for teachers in this context
            return <TeacherStockView 
                initialStock={initialStock} 
                initialOrders={orders.filter(o => o.teacherId === user.id)} 
            />;
        default:
            return (
                <div className="text-center p-8">
                    <p className="text-muted-foreground">You do not have permission to view this module.</p>
                </div>
            );
    }
}
