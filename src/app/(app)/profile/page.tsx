
"use client";

import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Mail, MessageSquare } from "lucide-react";
import { getUserInitials, getUserColor } from "@/lib/utils";
import { StudentForm } from "@/components/users/student-form";
import { StaffForm } from "@/components/users/staff-form";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import Link from 'next/link';

export default function ProfilePage() {
  const { user } = useAuth();

  if (!user) {
    return null; // Or a loading state
  }

  return (
    <div className="p-4 md:p-8">
      <Card className="w-full">
        <CardHeader>
          <CardTitle>My Profile</CardTitle>
          <CardDescription>
            Your personal information as recorded in the school system.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4 mb-8">
            <Avatar className="h-24 w-24">
              <AvatarImage src={user.avatarUrl} alt={user.name} />
              <AvatarFallback className={`text-3xl ${getUserColor(user.name)}`}>
                {getUserInitials(user.name)}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1">
              <h2 className="text-2xl font-bold">{user.name}</h2>
              <p className="text-muted-foreground text-xl">
                {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
              </p>
              {user.studentId && (
                <p className="text-sm text-muted-foreground">
                  Student ID: {user.studentId}
                </p>
              )}
            </div>
            <Button asChild>
              <Link href="/helpdesk?subject=Profile Change Request">
                 <MessageSquare className="mr-2 h-4 w-4" />
                 Request Changes
              </Link>
            </Button>
          </div>

          {user.role === 'student' && <StudentForm student={user} readOnly={true} />}
          {(user.role === 'admin' || user.role === 'staff') && <StaffForm staff={user} readOnly={true} />}

        </CardContent>
      </Card>
    </div>
  );
}
