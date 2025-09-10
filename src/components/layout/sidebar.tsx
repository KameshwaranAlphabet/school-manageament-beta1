
"use client";

import { usePathname } from "next/navigation";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import type { Role } from "@/types";
import {
  LayoutDashboard,
  Calendar,
  SlidersHorizontal,
  Megaphone,
  Salad,
  BookOpen,
  BookMarked,
  LifeBuoy,
  ClipboardList,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

interface NavItem {
  href: string;
  icon: React.ElementType;
  label: string;
  roles: Role[];
}

const navItems: NavItem[] = [
  {
    href: "/dashboard",
    icon: LayoutDashboard,
    label: "Dashboard",
    roles: ["admin", "staff", "student", "indent-admin"],
  },
  {
    href: "/announcements",
    icon: Megaphone,
    label: "Announcements",
    roles: ["admin", "staff", "student", "indent-admin"],
  },
  {
    href: "/calendar",
    icon: Calendar,
    label: "Calendar",
    roles: ["admin", "staff", "student", "indent-admin"],
  },
  {
    href: "/cafeteria",
    icon: Salad,
    label: "Cafeteria",
    roles: ["admin", "staff", "student", "indent-admin"],
  },
  {
    href: "/my-classes",
    icon: BookOpen,
    label: "My Classes",
    roles: ["staff", "student"],
  },
   {
    href: "/indent",
    icon: ClipboardList,
    label: "Indent",
    roles: ["staff", "indent-admin", "admin"],
  },
  {
    href: "/policies",
    icon: BookMarked,
    label: "School Policies",
    roles: ["admin", "staff", "student", "indent-admin"],
  },
  {
    href: "/users",
    icon: SlidersHorizontal,
    label: "Admin Console",
    roles: ["admin"],
  },
   {
    href: "/helpdesk",
    icon: LifeBuoy,
    label: "Help Desk",
    roles: ["admin", "staff", "student", "indent-admin"],
  },
];

export function AppSidebar() {
  const pathname = usePathname();
  const { user } = useAuth();

  const accessibleNavItems = user
    ? navItems.filter((item) => item.roles.includes(user.role))
    : [];

  return (
    <Sidebar collapsible="icon">
      {/* Header with Logo */}
      <SidebarHeader className="flex items-center justify-between px-4 py-3 border-b">
        <Link href="/dashboard" className="flex items-center gap-2">
          {/* Logo image only (4:1 ratio logo) */}
          <div className="w-[160px] group-data-[collapsible=icon]:w-10 transition-all duration-300">
            <Image
              src="https://firebasestorage.googleapis.com/v0/b/myalphabet-beta1.firebasestorage.app/o/aLphabet%20logo%20Black.png?alt=media&token=f7bebc6b-4d93-4d5b-9fcc-eed51690538c"
              alt="MyaLphabet"
              width={213}
              height={53}
              className="object-contain w-full h-auto dark:hidden"
              priority
            />
            <Image
              src="https://firebasestorage.googleapis.com/v0/b/myalphabet-beta1.firebasestorage.app/o/aLphabet%20logo%20white.png?alt=media&token=cb819c60-dfd7-4e47-a393-05ee062bb21b"
              alt="MyaLphabet"
              width={213}
              height={53}
              className="object-contain w-full h-auto hidden dark:block"
              priority
            />
          </div>
        </Link>
      </SidebarHeader>

      {/* Sidebar Navigation */}
      <SidebarContent className="px-3">
        <SidebarMenu className="mt-4">
          {accessibleNavItems.map((item) => {
            const isActive = item.href === '/dashboard' ? pathname === item.href : pathname.startsWith(item.href);
            return (
              <SidebarMenuItem key={item.href} className="my-1">
                <SidebarMenuButton
                  asChild
                  isActive={isActive}
                  tooltip={item.label}
                  className={`group flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors duration-200
                    ${
                      isActive
                        ? "bg-primary/10 text-primary font-semibold"
                        : "hover:bg-accent text-foreground/70"
                    }`}
                >
                  <Link href={item.href} className="flex items-center gap-3 w-full">
                    <item.icon
                      className={`h-5 w-5 transition-transform duration-200 group-hover:scale-105 ${
                        isActive ? "text-primary" : "text-muted-foreground"
                      }`}
                    />
                    <span className="text-sm font-medium group-data-[collapsible=icon]:hidden">
                      {item.label}
                    </span>
                  </Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>
      </SidebarContent>

      {/* Footer */}
      <SidebarFooter className="px-4 py-3 border-t">
        <div className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          © 2025 MyaLphabet
        </div>
        <div className="text-xs text-muted-foreground group-data-[collapsible=icon]:hidden">
          Version: 1.0.0 (Stable Release)
        </div>
      </SidebarFooter>
    </Sidebar>
  );
}
