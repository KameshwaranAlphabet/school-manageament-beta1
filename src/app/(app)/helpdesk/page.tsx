
import { HelpdeskClient } from "@/components/helpdesk/helpdesk-client";
import { getAllTickets } from "@/lib/helpdesk";
import { getUsers } from "@/lib/users";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { getCurrentUser } from "@/lib/users-server";

export default async function HelpdeskPage() {
    const user = await getCurrentUser();

    const [initialTickets, initialUsers] = await Promise.all([
        getAllTickets(),
        getUsers(user),
    ]);

    return (
        <div className="p-4 md:p-8">
            <div className="mb-6">
                <h1 className="text-3xl md:text-4xl font-bold tracking-tight">Help Desk</h1>
                <p className="text-lg text-muted-foreground mt-1">
                    Submit and track your support requests here.
                </p>
            </div>
             <Suspense fallback={<div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
                <HelpdeskClient initialTickets={initialTickets} allUsers={initialUsers} />
            </Suspense>
        </div>
    );
}
