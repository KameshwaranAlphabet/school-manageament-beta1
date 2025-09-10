
"use client";

import { useMemo } from 'react';
import type { IndentOrder, User } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { isThisMonth } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getUserInitials, getUserColor } from '@/lib/utils';
import { Crown } from 'lucide-react';

export interface TopTeacherInfo {
    userId: string;
    name: string;
    avatarUrl?: string;
    count: number;
}

interface TopTeacherDialogProps {
    isOpen: boolean;
    onClose: () => void;
    orders: IndentOrder[];
    allUsers: User[];
}

export function TopTeacherDialog({ isOpen, onClose, orders, allUsers }: TopTeacherDialogProps) {
    const usersById = useMemo(() => new Map(allUsers.map(u => [u.id, u])), [allUsers]);

    const rankedTeachers = useMemo(() => {
        const ordersThisMonth = orders.filter(o => isThisMonth(new Date(o.createdAt)));
        
        const orderCounts = ordersThisMonth.reduce((acc, order) => {
            acc[order.teacherId] = (acc[order.teacherId] || 0) + 1;
            return acc;
        }, {} as Record<string, number>);

        const ranked: TopTeacherInfo[] = Object.entries(orderCounts)
            .map(([userId, count]) => {
                const user = usersById.get(userId);
                return {
                    userId,
                    name: user?.name || 'Unknown User',
                    avatarUrl: user?.avatarUrl,
                    count,
                };
            })
            .sort((a,b) => b.count - a.count);
        
        return ranked;

    }, [orders, usersById]);

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-md">
                <DialogHeader>
                    <DialogTitle>Top Teacher Leaderboard (This Month)</DialogTitle>
                    <DialogDescription>
                        Teachers ranked by the number of indent orders placed.
                    </DialogDescription>
                </DialogHeader>
                <ScrollArea className="h-72 my-4">
                    <div className="space-y-4 pr-6">
                        {rankedTeachers.length > 0 ? rankedTeachers.map((teacher, index) => (
                             <div key={teacher.userId} className="flex items-center gap-4">
                                <div className="text-lg font-bold w-6 text-center text-muted-foreground">{index + 1}</div>
                                <Avatar className="h-10 w-10">
                                    <AvatarImage src={teacher.avatarUrl} alt={teacher.name} />
                                    <AvatarFallback className={getUserColor(teacher.name)}>
                                        {getUserInitials(teacher.name)}
                                    </AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <p className="font-semibold">{teacher.name}</p>
                                    <p className="text-sm text-muted-foreground">{teacher.count} orders placed</p>
                                </div>
                                {index === 0 && <Crown className="h-6 w-6 text-yellow-500" />}
                            </div>
                        )) : (
                            <div className="text-center text-muted-foreground py-10">
                                No orders have been placed this month yet.
                            </div>
                        )}
                    </div>
                </ScrollArea>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

    
