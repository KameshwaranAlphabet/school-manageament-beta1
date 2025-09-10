

"use client";

import { useState, useEffect, useMemo }from 'react';
import type { StockItem, IndentOrder, User, SpecialRequestStatus } from '@/types';
import { IndentStats, type IndentFilter } from './indent-stats';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PendingOrdersPanel } from './pending-orders-panel';
import { StockManagementPanel } from './stock-management-panel';
import { AllOrdersPanel } from './all-orders-panel';
import { FulfillmentPanel } from './fulfillment-panel';
import { getStockItems } from '@/lib/stock';
import { getIndentOrders } from '@/lib/indents';
import { getSpecialRequestStatus } from '@/lib/special-requests';
import { LowStockDialog } from './low-stock-dialog';
import { MonthlyOrdersDialog } from './monthly-orders-dialog';
import { SpecialRequestDialog } from './special-request-dialog';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { WalkinOrderDialog } from './walkin-order-dialog';


interface IndentAdminDashboardProps {
    initialStock: StockItem[];
    initialOrders: IndentOrder[];
    allUsers: User[];
}

export function IndentAdminDashboard({ initialStock, initialOrders, allUsers }: IndentAdminDashboardProps) {
    const [stock, setStock] = useState(initialStock);
    const [orders, setOrders] = useState(initialOrders);
    const [specialRequestStatus, setSpecialRequestStatus] = useState<SpecialRequestStatus>({ isEnabled: false, message: ''});
    const [activeFilter, setActiveFilter] = useState<IndentFilter | null>(null);
    const [isLowStockDialogOpen, setIsLowStockDialogOpen] = useState(false);
    const [isMonthlyOrdersDialogOpen, setIsMonthlyOrdersDialogOpen] = useState(false);
    const [isSpecialRequestDialogOpen, setIsSpecialRequestDialogOpen] = useState(false);
    const [isWalkinOrderDialogOpen, setIsWalkinOrderDialogOpen] = useState(false);
    const [activeTab, setActiveTab] = useState("pending_orders");
    
    const refreshData = async () => {
        const [refreshedStock, refreshedOrders, refreshedStatus] = await Promise.all([
            getStockItems(),
            getIndentOrders(),
            getSpecialRequestStatus()
        ]);
        setStock(refreshedStock);
        setOrders(refreshedOrders);
        setSpecialRequestStatus(refreshedStatus);
    };

    useEffect(() => {
        getSpecialRequestStatus().then(setSpecialRequestStatus);
    }, []);

    const handleFilterChange = (filter: IndentFilter | null) => {
        setActiveFilter(filter);
        if (filter?.status) {
            setActiveTab("all_orders");
        } else if (filter?.lowStock) {
            setActiveTab("stock_management");
        }
    };
    
    const filteredOrders = useMemo(() => {
        if (!activeFilter || !activeFilter.status) return orders;
        return orders.filter(o => o.status === activeFilter.status);
    }, [orders, activeFilter]);

    const filteredStock = useMemo(() => {
        if (!activeFilter || !activeFilter.lowStock) return stock;
        return stock.filter(s => s.availableQuantity < (s.lowStockThreshold || 10));
    }, [stock, activeFilter]);
    
    return (
        <div className="space-y-6">
            <IndentStats 
                stock={stock} 
                orders={orders} 
                allUsers={allUsers}
                activeFilter={activeFilter}
                specialRequestStatus={specialRequestStatus}
                onFilterChange={handleFilterChange}
                onLowStockClick={() => setIsLowStockDialogOpen(true)}
                onMonthlyOrdersClick={() => setIsMonthlyOrdersDialogOpen(true)}
                onSpecialRequestClick={() => setIsSpecialRequestDialogOpen(true)}
            />
             <Tabs value={activeTab} onValueChange={setActiveTab}>
                 <div className="flex justify-between items-center">
                    <TabsList>
                        <TabsTrigger value="pending_orders">Pending Orders</TabsTrigger>
                        <TabsTrigger value="fulfillment">Fulfillment</TabsTrigger>
                        <TabsTrigger value="stock_management">Stock Management</TabsTrigger>
                        <TabsTrigger value="all_orders">All Orders</TabsTrigger>
                    </TabsList>
                    <Button onClick={() => setIsWalkinOrderDialogOpen(true)}>
                        <Plus className="mr-2 h-4 w-4" />
                        New Walk-in Order
                    </Button>
                </div>
                <TabsContent value="pending_orders" className="mt-4">
                    <PendingOrdersPanel 
                        orders={orders.filter(o => o.status === 'pending')} 
                        allUsers={allUsers}
                        onOrderUpdate={refreshData}
                    />
                </TabsContent>
                <TabsContent value="fulfillment" className="mt-4">
                    <FulfillmentPanel
                        orders={orders.filter(o => ['approved', 'partially-approved', 'packed'].includes(o.status))}
                        allUsers={allUsers}
                        onOrderUpdate={refreshData}
                    />
                </TabsContent>
                <TabsContent value="stock_management" className="mt-4">
                    <StockManagementPanel initialStock={filteredStock} onStockUpdate={refreshData} />
                </TabsContent>
                <TabsContent value="all_orders" className="mt-4">
                    <AllOrdersPanel orders={filteredOrders} allUsers={allUsers} />
                </TabsContent>
            </Tabs>
            
            <LowStockDialog
                isOpen={isLowStockDialogOpen}
                onClose={() => setIsLowStockDialogOpen(false)}
                stockItems={stock}
            />
            <MonthlyOrdersDialog
                isOpen={isMonthlyOrdersDialogOpen}
                onClose={() => setIsMonthlyOrdersDialogOpen(false)}
                orders={orders}
                allUsers={allUsers}
            />
            <SpecialRequestDialog
                isOpen={isSpecialRequestDialogOpen}
                onClose={() => setIsSpecialRequestDialogOpen(false)}
                initialStatus={specialRequestStatus}
                onStatusChange={setSpecialRequestStatus}
            />
            {isWalkinOrderDialogOpen && (
                <WalkinOrderDialog
                    isOpen={isWalkinOrderDialogOpen}
                    onClose={() => setIsWalkinOrderDialogOpen(false)}
                    allUsers={allUsers}
                    stockItems={stock}
                    onOrderPlaced={refreshData}
                />
            )}
        </div>
    )
}
