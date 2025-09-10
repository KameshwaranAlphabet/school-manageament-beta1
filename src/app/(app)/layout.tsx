
"use client";

import type { ReactNode } from "react";
import { SidebarProvider, SidebarInset } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/sidebar";
import { Header } from "@/components/layout/header";
import { RouteGuard } from "@/components/layout/route-guard";


export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <SidebarProvider>
      <RouteGuard>
        <AppSidebar />
        <SidebarInset className="flex flex-col h-screen">
          <Header />
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
        </SidebarInset>
      </RouteGuard>
    </SidebarProvider>
  );
}
