

"use client";

import { useState } from "react";
import type { User, Role } from "@/types";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "../ui/button";
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { StudentForm } from "./student-form";
import { StaffForm } from "./staff-form";
import { UserTypeSelection } from "./user-type-selection";

interface UserEditFormProps {
    user: User | null;
    newUserType: 'student' | 'staff';
}


export function UserEditForm({ user, newUserType }: UserEditFormProps) {
    const router = useRouter();

    const renderForm = () => {
        if (!user) { // Creating a new user
            if (newUserType === 'student') return <StudentForm student={null} />;
            return <StaffForm staff={null} />;
        }
        
        // Editing an existing user
        switch(user.role) {
            case 'student':
                return <StudentForm student={user} />;
            case 'staff':
            case 'admin':
            case 'indent-admin':
            case 'parent':
                 return <StaffForm staff={user} />;
            default:
                return <p>Unsupported user role for editing.</p>;
        }
    }


    return (
        <Card>
            <CardHeader>
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => router.push('/users')}>
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <CardTitle className="text-2xl">{user ? `Edit User: ${user.name}` : "Create New User"}</CardTitle>
                        <CardDescription>
                            {user ? "Update the user's details below." : "Fill in the details for the new user."}
                        </CardDescription>
                    </div>
                </div>
            </CardHeader>
            <CardContent>
                <Card>
                    <CardContent className="p-6">
                       {renderForm()}
                    </CardContent>
                </Card>
            </CardContent>
        </Card>
    );
}
