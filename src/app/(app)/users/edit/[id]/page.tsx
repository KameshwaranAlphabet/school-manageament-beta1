
import { Suspense } from "react";
import { UserEditForm } from "@/components/users/user-edit-form";
import { getUserById, getUsers } from "@/lib/users";
import type { User } from "@/types";
import { Loader2 } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { notFound } from "next/navigation";

interface UserEditPageProps {
  params: { id: string };
  searchParams: { type?: 'student' | 'staff' };
}

export default async function UserEditPage({ params, searchParams }: UserEditPageProps) {
    const id = params.id as string;
    
    let user: User | null = null;
    let newUserType = searchParams.type || 'staff';

    if (id !== 'new') {
        user = await getUserById(id);
        if (!user) {
            notFound();
        }
    }

    return (
        <div className="p-4 md:p-8">
             <Suspense fallback={<div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
                <UserEditForm 
                    user={user}
                    newUserType={newUserType}
                />
            </Suspense>
        </div>
    );
}
