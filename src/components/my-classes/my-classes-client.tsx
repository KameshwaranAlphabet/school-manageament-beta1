
"use client";

import { useState, useMemo, useEffect, memo } from 'react';
import type { SchoolClass, User } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardContent } from '../ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';
import { Skeleton } from '../ui/skeleton';
import { getUserInitials, getUserColor } from '@/lib/utils';
import { Badge } from '../ui/badge';

interface MyClassesClientProps {
    initialClasses: SchoolClass[];
    allUsers: User[];
}

function MyClassesClientComponent({ initialClasses, allUsers }: MyClassesClientProps) {
    const { user } = useAuth();
    const [loading, setLoading] = useState(true);

    const myClasses = useMemo(() => {
        if (!user) return [];
        return initialClasses.filter(c => {
            if (user.role === 'staff') return c.teacherId === user.id;
            if (user.role === 'student') return c.studentIds.includes(user.id);
            return false;
        });
    }, [user, initialClasses]);

    useEffect(() => {
        if (user && allUsers.length > 0) {
            setLoading(false);
        }
    }, [user, allUsers]);

    const usersById = useMemo(() => {
        const map = new Map<string, User>();
        allUsers.forEach(u => map.set(u.id, u));
        return map;
    }, [allUsers]);

    if (loading) {
        return (
            <div className="space-y-4">
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
                <Skeleton className="h-32 w-full" />
            </div>
        )
    }
    
    if (myClasses.length === 0) {
        return (
            <Card>
                <CardContent className="p-8 text-center text-muted-foreground">
                    You are not currently assigned to any classes.
                </CardContent>
            </Card>
        )
    }

    return (
        <Accordion type="single" collapsible className="w-full space-y-4">
            {myClasses.map(cls => {
                const teacher = cls.teacherId ? usersById.get(cls.teacherId) : null;
                const isTeacherValid = teacher && teacher.role === 'staff';
                return (
                 <AccordionItem value={cls.id} key={cls.id} className="border rounded-lg bg-card">
                    <AccordionTrigger className="p-6 hover:no-underline">
                        <div className="flex justify-between items-center w-full">
                            <div className="text-left">
                                <h3 className="text-xl font-bold">{cls.name}</h3>
                                <p className="text-sm text-muted-foreground">{cls.description}</p>
                                {user?.role === 'student' && isTeacherValid && (
                                     <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                                        <Avatar className="h-6 w-6">
                                            <AvatarImage src={teacher.avatarUrl} alt={teacher.name} />
                                            <AvatarFallback className={getUserColor(teacher.name)}>{getUserInitials(teacher.name)}</AvatarFallback>
                                        </Avatar>
                                        <span>{teacher.name}</span>
                                    </div>
                                )}
                            </div>
                            <Badge variant="secondary" className="mr-4">{cls.studentIds.length} Students</Badge>
                        </div>
                    </AccordionTrigger>
                    <AccordionContent className="p-6 pt-0">
                         <h4 className="text-md font-semibold mb-4 text-primary">Enrolled Students ({cls.studentIds.length})</h4>
                          {cls.studentIds.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {cls.studentIds.map(studentId => {
                                    const student = usersById.get(studentId);
                                    if (!student) return null;
                                    return (
                                        <div key={student.id} className="flex items-center gap-3 p-2 rounded-md border">
                                            <Avatar className="h-9 w-9 shrink-0">
                                                <AvatarImage src={student.avatarUrl} alt={student.name} />
                                                <AvatarFallback className={getUserColor(student.name)}>{getUserInitials(student.name)}</AvatarFallback>
                                            </Avatar>
                                            <div className="flex-1 min-w-0">
                                                <p className="font-medium truncate">{student.name}</p>
                                                <p className="text-xs text-muted-foreground truncate">{student.email}</p>
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                         ) : (
                            <p className="text-sm text-muted-foreground">There are no students enrolled in this class yet.</p>
                         )}
                    </AccordionContent>
                </AccordionItem>
            )})}
        </Accordion>
    )
}

export const MyClassesClient = memo(MyClassesClientComponent);
