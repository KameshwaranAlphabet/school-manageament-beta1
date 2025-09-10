
import { MyClassesClient } from "@/components/my-classes/my-classes-client";
import { getClasses } from "@/lib/classes";
import { getUsers } from "@/lib/users";
import { getCurrentUser } from "@/lib/users-server";

export default async function MyClassesPage() {
    const user = await getCurrentUser();
    const [initialClasses, allUsers] = await Promise.all([
        getClasses(),
        getUsers(user)
    ]);
    
    return (
        <div className="p-4 md:p-8">
            <h1 className="mb-4 text-2xl md:text-3xl font-bold tracking-tight">My Classes</h1>
            <p className="mb-8 text-muted-foreground">View details about your assigned classes and enrolled students.</p>
            <MyClassesClient initialClasses={initialClasses} allUsers={allUsers} />
        </div>
    )
}
