
import { getUsers } from "@/lib/users";
import { UsersClient } from "@/components/users/users-client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Users, Book } from "lucide-react";
import { ClassesClient } from "@/components/classes/classes-client";
import { getClasses } from "@/lib/classes";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/users-server";


export default async function UsersPage() {
    const user = await getCurrentUser();
    
    const [
        initialUsers,
        initialClasses, 
    ] = await Promise.all([
        getUsers(user),
        getClasses(),
    ]);

    return (
        <div className="p-4 md:p-8 flex flex-col h-full">
            <div className="flex-shrink-0">
                <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Admin Console</h1>
                <p className="text-muted-foreground">
                    Manage users and classes.
                </p>
            </div>
            <Tabs defaultValue="users" className="flex flex-col flex-grow mt-4">
                <TabsList className="w-full md:w-auto self-start">
                    <TabsTrigger value="users"><Users className="mr-2 h-4 w-4" />Users</TabsTrigger>
                    <TabsTrigger value="classes"><Book className="mr-2 h-4 w-4" />Classes</TabsTrigger>
                </TabsList>
                <div className="flex-grow mt-4">
                    <TabsContent value="users" className="h-full">
                        <UsersClient initialUsers={initialUsers} />
                    </TabsContent>
                    <TabsContent value="classes" className="h-full">
                        <ClassesClient 
                            initialClasses={initialClasses} 
                            initialUsers={initialUsers}
                        />
                    </TabsContent>
                </div>
            </Tabs>
        </div>
    );
}
