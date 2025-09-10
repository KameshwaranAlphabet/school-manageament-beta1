
"use client";

import { useState, useEffect } from 'react';
import { Bell, Megaphone, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from '../ui/badge';
import { getNotifications, markAllAsRead } from '@/lib/notifications';
import type { Notification, Role } from '@/types';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '../ui/scroll-area';
import Link from 'next/link';

const iconMap = {
    announcement: Megaphone,
    event: Calendar,
}

interface NotificationBellProps {
    userRole?: Role;
}

export function NotificationBell({ userRole }: NotificationBellProps) {
    const [notifications, setNotifications] = useState<Notification[]>([]);
    const [unreadCount, setUnreadCount] = useState(0);

    useEffect(() => {
        const fetchNotifications = async () => {
            const fetchedNotifications = await getNotifications(userRole);
            setNotifications(fetchedNotifications);
            setUnreadCount(fetchedNotifications.filter(n => !n.read).length);
        };
        if(userRole) {
            fetchNotifications();
        }
    }, [userRole]);
    
    const handleOpenChange = async (isOpen: boolean) => {
        if (isOpen && unreadCount > 0) {
            await markAllAsRead();
            setUnreadCount(0);
            setNotifications(prev => prev.map(n => ({ ...n, read: true })));
        }
    }

    return (
        <DropdownMenu onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
                 <Button variant="outline" size="icon" className="relative">
                    <Bell className="h-[1.2rem] w-[1.2rem]" />
                    {unreadCount > 0 && (
                        <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center p-0">{unreadCount}</Badge>
                    )}
                    <span className="sr-only">Toggle notifications</span>
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-80 md:w-96" align="end">
                <DropdownMenuLabel>Recent Notifications</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <ScrollArea className="h-[300px]">
                    {notifications.length > 0 ? (
                        notifications.map(notification => {
                             const Icon = iconMap[notification.type] || Megaphone;
                             return (
                                 <DropdownMenuItem key={notification.id} asChild>
                                    <Link href={notification.link || '#'} className="flex items-start gap-3">
                                        <div className="flex-shrink-0 pt-1">
                                            <Icon className="h-4 w-4 text-muted-foreground" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-medium text-sm text-foreground">{notification.title}</p>
                                            <p className="text-xs text-muted-foreground">{notification.description}</p>
                                            <p className="text-xs text-muted-foreground/80 mt-1">
                                                {formatDistanceToNow(notification.createdAt, { addSuffix: true })}
                                            </p>
                                        </div>
                                    </Link>
                                </DropdownMenuItem>
                            )
                        })
                    ) : (
                        <div className="text-center text-sm text-muted-foreground py-10 px-4">
                            You have no new notifications.
                        </div>
                    )}
                </ScrollArea>
                 <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                     <Link href="/announcements" className="w-full flex justify-center">
                        <p className="text-sm text-muted-foreground">View all announcements</p>
                    </Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
