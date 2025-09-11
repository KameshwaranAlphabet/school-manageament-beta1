
"use client";

import { MyClassesClient } from "@/components/my-classes/my-classes-client";
import { getClasses } from "@/lib/classes";
import { getUsers } from "@/lib/users";
import { useAuth } from "@/hooks/use-auth";
import { useEffect, useState } from "react";
import type { SchoolClass, User } from "@/types";

export default function MyClassesPage() {
    const { user } = useAuth();
    const [initialClasses, setInitialClasses] = useState<SchoolClass[]>([]);
    const [allUsers, setAllUsers] = useState<User[]>([]);

    useEffect(() => {
        if (user) {
            async function fetchData() {
                const [classes, users] = await Promise.all([
                    getClasses(),
                    getUsers(user)
                ]);
                setInitialClasses(classes);
                setAllUsers(users);
            }
            fetchData();
        }
    }, [user]);
    
    return (
        <div className="p-4 md:p-8">
            <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">My Classes</h1>
            <p className="mb-8 text-muted-foreground">View details about your assigned classes and enrolled students.</p>
            <MyClassesClient initialClasses={initialClasses} allUsers={allUsers} />
        </div>
    )
}
