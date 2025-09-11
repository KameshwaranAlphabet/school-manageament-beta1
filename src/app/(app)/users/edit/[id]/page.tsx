
import { Suspense } from "react";
import { UserEditFormWrapper } from "@/components/users/user-edit-form-wrapper";
import { getUserById } from "@/lib/users";
import type { User } from "@/types";
import { Loader2 } from "lucide-react";
import { notFound } from "next/navigation";

interface UserEditPageProps {
  params: { id: string };
  searchParams: { [key: string]: string | string[] | undefined };
}

export default async function UserEditPage({ params, searchParams }: UserEditPageProps) {
    const id = params.id as string;
    
    let user: User | null = null;
    
    if (id !== 'new') {
        user = await getUserById(id);
        if (!user) {
            notFound();
        }
    }

    // Pass searchParams to the client component wrapper
    const newUserType = (searchParams?.type as 'student' | 'staff') || 'staff';

    return (
        <div className="p-4 md:p-8">
             <Suspense fallback={<div className="flex justify-center items-center h-64"><Loader2 className="h-8 w-8 animate-spin" /></div>}>
                <UserEditFormWrapper 
                    user={user}
                    newUserType={newUserType}
                />
            </Suspense>
        </div>
    );
}
