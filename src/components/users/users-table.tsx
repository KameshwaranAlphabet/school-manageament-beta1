
"use client";

import type { User, Role } from "@/types";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Edit, Megaphone, Trash2 } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../ui/tooltip";
import { ScrollArea } from "../ui/scroll-area";
import { getUserInitials, getUserColor } from "@/lib/utils";
import { memo, useTransition } from "react";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next/navigation";
import { deleteUser } from "@/lib/users";
import { useAuth } from "@/hooks/use-auth";
import { deleteUserCompletely } from "@/lib/users-server-actions";

interface UsersTableProps {
  users: User[];
  onEditUser: (user: User) => void;
}

const roleColors: Record<Role, "default" | "secondary" | "destructive" | "outline"> = {
    admin: 'destructive',
    staff: 'secondary',
    'indent-admin': 'secondary',
    student: 'default',
    parent: 'default',
}

function UsersTableComponent({ users, onEditUser }: UsersTableProps) {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleDelete = (userIdToDelete: string) => {
    startTransition(async () => {
      try {
        await deleteUserCompletely(userIdToDelete);
        toast({
          title: "User Deleted",
          description: "The user has been permanently deleted from the system.",
        });
        router.refresh(); 
      } catch (error: any) {
        console.error(error);
        toast({
          variant: "destructive",
          title: "Deletion Failed",
          description: error.message || "Could not delete the user. Please try again.",
        });
      }
    });
  };
    
  return (
    <div className="rounded-md border flex-grow flex flex-col">
        <TooltipProvider>
            <ScrollArea className="flex-grow">
                <Table className="table-fixed">
                    <TableHeader>
                        <TableRow>
                            <TableHead>User</TableHead>
                            <TableHead className="hidden md:table-cell">Email</TableHead>
                            <TableHead className="w-[120px]">Role</TableHead>
                            <TableHead className="w-[120px]">Permissions</TableHead>
                            <TableHead className="w-[80px] text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {users.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={5} className="h-24 text-center">
                                    No users found for this role.
                                </TableCell>
                            </TableRow>
                        ) : (
                            users.map((user) => (
                            <TableRow key={user.id}>
                                <TableCell>
                                    <div className="flex items-center gap-3">
                                        <Avatar>
                                            <AvatarImage src={user.avatarUrl} alt={user.name} />
                                            <AvatarFallback className={getUserColor(user.name)}>{getUserInitials(user.name)}</AvatarFallback>
                                        </Avatar>
                                    <div className="min-w-0">
                                        <span className="font-medium truncate block">{user.name}</span>
                                        <div className="md:hidden text-sm text-muted-foreground truncate">{user.email}</div>
                                    </div>
                                    </div>
                                </TableCell>
                                <TableCell className="hidden md:table-cell truncate">{user.email}</TableCell>
                                <TableCell className="w-[120px]">
                                     {user.role ? (
                                        <Badge variant={roleColors[user.role]}>{user.role.charAt(0).toUpperCase() + user.role.slice(1).replace('-admin', ' Admin')}</Badge>
                                     ) : (
                                        <Badge variant="outline">No role</Badge>
                                     )}
                                </TableCell>
                                <TableCell className="w-[120px]">
                                    <div className="flex items-center justify-start">
                                        {user.role === 'staff' && user.canPostAnnouncements && (
                                            <Tooltip>
                                                <TooltipTrigger>
                                                    <Megaphone className="h-5 w-5 text-primary" />
                                                </TooltipTrigger>
                                                <TooltipContent>
                                                    <p>Can post announcements</p>
                                                </TooltipContent>
                                            </Tooltip>
                                        )}
                                    </div>
                                </TableCell>
                                <TableCell className="w-[80px] text-right">
                                    <Button variant="ghost" size="icon" onClick={() => onEditUser(user)}>
                                        <Edit className="h-4 w-4" />
                                        <span className="sr-only">Edit user</span>
                                    </Button>
                                    <AlertDialog>
                                        <AlertDialogTrigger asChild>
                                          <Button variant="ghost" size="icon" disabled={isPending || user.id === currentUser?.id} className="text-destructive hover:text-destructive">
                                              <Trash2 className="h-4 w-4" />
                                              <span className="sr-only">Delete user</span>
                                          </Button>
                                        </AlertDialogTrigger>
                                        <AlertDialogContent>
                                            <AlertDialogHeader>
                                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                                <AlertDialogDescription>
                                                    This action cannot be undone. This will permanently delete the user from authentication and the database.
                                                </AlertDialogDescription>
                                            </AlertDialogHeader>
                                            <AlertDialogFooter>
                                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                <AlertDialogAction onClick={() => handleDelete(user.id)} className="bg-destructive hover:bg-destructive/90">
                                                    Delete
                                                </AlertDialogAction>
                                            </AlertDialogFooter>
                                        </AlertDialogContent>
                                    </AlertDialog>
                                </TableCell>
                            </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </ScrollArea>
        </TooltipProvider>
    </div>
  );
}

export const UsersTable = memo(UsersTableComponent);
