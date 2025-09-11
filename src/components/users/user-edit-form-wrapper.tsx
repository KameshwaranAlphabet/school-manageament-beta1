
"use client";

import type { User } from "@/types";
import { UserEditForm } from "./user-edit-form";

interface UserEditFormWrapperProps {
    user: User | null;
    newUserType: 'student' | 'staff';
}

export function UserEditFormWrapper({ user, newUserType }: UserEditFormWrapperProps) {
    // This component now acts as the client boundary,
    // receiving the searchParams as a simple prop.
    return (
       <UserEditForm 
            user={user}
            newUserType={newUserType}
        />
    );
}
