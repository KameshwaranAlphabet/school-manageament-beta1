
"use client";

import type { ReactNode } from "react";
import { useAuth } from "@/hooks/use-auth";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Role } from "@/types";
import { Logo } from "@/components/logo";
import { Loader2 } from "lucide-react";
import Image from "next/image";

const routePermissions: Record<string, Role[]> = {
    '/dashboard': ["admin", "staff", "student", "indent-admin"],
    '/announcements': ["admin", "staff", "student", "indent-admin"],
    '/calendar': ["admin", "staff", "student", "indent-admin"],
    '/cafeteria': ["admin", "staff", "student", "indent-admin"],
    '/my-classes': ["staff", "student"],
    '/indent': ["staff", "indent-admin", "admin"],
    '/policies': ["admin", "staff", "student", "indent-admin"],
    '/users': ["admin"],
    '/helpdesk': ["admin", "staff", "student", "indent-admin"],
    '/profile': ["admin", "staff", "student", "indent-admin"],
    '/settings': ["admin", "staff", "student", "indent-admin"],
};

export function RouteGuard({ children }: { children: ReactNode }) {
    const { user, loading } = useAuth();
    const pathname = usePathname();
    const router = useRouter();
    const [isAuthorized, setIsAuthorized] = useState(false);

    useEffect(() => {
        if (loading) return;

        if (!user) {
            router.push('/');
            return;
        }

        const requiredRoles = Object.entries(routePermissions).find(([route]) => pathname.startsWith(route))?.[1];

        // Specific redirect for admin role from dashboard to users page
        if (user.role === 'admin' && pathname === '/dashboard') {
            router.push('/users');
            // No need to setIsAuthorized(true) here, the effect will re-run on the new path
            return;
        }

        if (requiredRoles && requiredRoles.includes(user.role)) {
            setIsAuthorized(true);
        } else if (pathname === '/auth-success' || pathname.startsWith('/users/edit/') || pathname === '/access-denied') { // Allow specific pages
             setIsAuthorized(true);
        } else {
            router.push('/access-denied');
        }

    }, [user, loading, pathname, router]);

    if (!isAuthorized || loading) {
        return (
            <div className="flex h-screen w-full items-center justify-center bg-background">
                <div className="flex flex-col items-center gap-4">
                     <div className="w-48">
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
                    <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
                    <p className="text-muted-foreground">Loading & Verifying Access...</p>
                </div>
            </div>
        )
    }

    return <>{children}</>;
}
