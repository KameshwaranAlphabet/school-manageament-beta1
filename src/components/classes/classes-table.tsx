
"use client";

import type { SchoolClass, User } from "@/types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Edit, Plus, Trash2 } from "lucide-react";
import { Badge } from "../ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "../ui/alert-dialog";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../ui/card";
import { ScrollArea } from "../ui/scroll-area";
import { memo } from "react";

interface ClassesTableProps {
    classes: SchoolClass[];
    users: User[];
    onEditClass: (cls: SchoolClass) => void;
    onDeleteClass: (classId: string) => void;
    onAddClass: () => void;
}

function ClassesTableComponent({ classes, users, onEditClass, onDeleteClass, onAddClass }: ClassesTableProps) {
    const getTeacherName = (teacherId: string | null) => {
        if (!teacherId) return <span className="text-muted-foreground">Not assigned</span>;
        return users.find(u => u.id === teacherId)?.name || 'Unknown Teacher';
    };

    return (
        <Card className="h-full flex flex-col">
            <CardHeader>
                <CardTitle>Class Management</CardTitle>
                <CardDescription>Create, edit, and manage school classes.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col flex-grow">
                 <div className="mb-4 flex justify-end">
                    <Button onClick={onAddClass} data-testid="add-class-button">
                        <Plus className="mr-2 h-4 w-4" />
                        Add Class
                    </Button>
                </div>
                <div className="rounded-md border flex-grow flex flex-col">
                    <ScrollArea className="flex-grow">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Class Name</TableHead>
                                    <TableHead>Department</TableHead>
                                    <TableHead>Teacher</TableHead>
                                    <TableHead>Students</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {classes.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={5} className="h-24 text-center">
                                            No classes found.
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    classes.map((cls) => (
                                        <TableRow key={cls.id}>
                                            <TableCell className="font-medium">{cls.name}</TableCell>
                                            <TableCell>
                                                {cls.department ? (
                                                    <Badge variant="outline">{cls.department}</Badge>
                                                ) : (
                                                    <span className="text-muted-foreground">N/A</span>
                                                )}
                                            </TableCell>
                                            <TableCell>{getTeacherName(cls.teacherId)}</TableCell>
                                            <TableCell>
                                                <Badge variant="secondary">{cls.studentIds.length} students</Badge>
                                            </TableCell>
                                            <TableCell className="text-right space-x-2">
                                                <Button variant="ghost" size="icon" onClick={() => onEditClass(cls)}>
                                                    <Edit className="h-4 w-4" />
                                                    <span className="sr-only">Edit class</span>
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon">
                                                            <Trash2 className="h-4 w-4 text-destructive" />
                                                            <span className="sr-only">Delete class</span>
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This action cannot be undone. This will permanently delete the class.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => onDeleteClass(cls.id)} className="bg-destructive hover:bg-destructive/90">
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
                </div>
            </CardContent>
        </Card>
    );
}

export const ClassesTable = memo(ClassesTableComponent);
