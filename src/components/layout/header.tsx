
"use client"

import { SidebarTrigger } from "@/components/ui/sidebar"
import { UserNav } from "@/components/layout/user-nav"
import { ThemeToggle } from "@/components/theme-toggle"
import { NotificationBell } from "./notification-bell"
import { useAuth } from "@/hooks/use-auth"

export function Header() {
  const { user } = useAuth();
  return (
    <header className="flex h-16 shrink-0 items-center gap-4 border-b bg-background px-4 md:px-6">
        <SidebarTrigger />
        <div className="flex w-full items-center justify-end gap-4">
            <ThemeToggle />
            <NotificationBell userRole={user?.role} />
            <UserNav />
        </div>
    </header>
  )
}
