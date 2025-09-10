
"use client";

import { useState, useMemo } from "react";
import type { User } from "@/types";
import { UsersTable } from "./users-table";
import { Button } from "../ui/button";
import { Plus } from "lucide-react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { Tabs, TabsList, TabsTrigger } from "../ui/tabs";

interface UsersClientProps {
    initialUsers: User[];
}

export function UsersClient({ initialUsers }: UsersClientProps) {
    const [users, setUsers] = useState(initialUsers);
    const [activeTab, setActiveTab] = useState<'all' | 'staff' | 'student'>('all');
    const router = useRouter();

    const handleOpenNewUserDialog = () => {
        const userType = activeTab === 'student' ? 'student' : 'staff';
        router.push(`/users/edit/new?type=${userType}`);
    };

    const handleOpenEditUserDialog = (user: User) => {
        router.push(`/users/edit/${user.id}`);
    };

    const filteredUsers = useMemo(() => {
        if (activeTab === 'all') {
            return users;
        }
        if (activeTab === 'staff') {
            return users.filter(user => user.role === 'staff' || user.role === 'admin' || user.role === 'indent-admin');
        }
        return users.filter(user => user.role === activeTab);
    }, [users, activeTab]);


    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>User Management</CardTitle>
                <CardDescription>Add, edit, and manage all users in the system.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow flex flex-col">
                <div className="flex justify-between items-center mb-4">
                    <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as 'all' | 'staff' | 'student')}>
                        <TabsList>
                            <TabsTrigger value="all">All</TabsTrigger>
                            <TabsTrigger value="staff">Staff</TabsTrigger>
                            <TabsTrigger value="student">Students</TabsTrigger>
                        </TabsList>
                    </Tabs>
                    <Button onClick={handleOpenNewUserDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add {activeTab === 'student' ? 'Student' : 'Staff'}
                    </Button>
                </div>
                <UsersTable users={filteredUsers} onEditUser={handleOpenEditUserDialog} />
            </CardContent>
        </Card>
    );
}
