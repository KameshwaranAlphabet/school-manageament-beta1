
"use client";

import type { SchoolPolicy } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '../ui/card';
import { Button } from '../ui/button';
import Link from 'next/link';
import { BookMarked } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { ScrollArea } from '../ui/scroll-area';

interface PolicyCardProps {
    policies: SchoolPolicy[];
}

export function PolicyCard({ policies }: PolicyCardProps) {

    const recentPolicies = policies
        .sort((a,b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())
        .slice(0, 3);

    return (
        <Card className="flex flex-col h-full">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-xl">
                    <BookMarked className="h-5 w-5 text-primary" />
                    Recently Updated Policies
                </CardTitle>
                <CardDescription>Stay informed with the latest policy updates.</CardDescription>
            </CardHeader>
            <CardContent className="flex-grow p-0">
                <ScrollArea className="h-full px-6">
                    <ul className="space-y-4">
                        {recentPolicies.length > 0 ? recentPolicies.map(policy => (
                            <li key={policy.id}>
                                <h4 className="font-semibold text-sm truncate">{policy.title}</h4>
                                <p className="text-xs text-muted-foreground">
                                    Updated {formatDistanceToNow(policy.updatedAt, { addSuffix: true })}
                                </p>
                            </li>
                        )) : (
                             <li className="text-center text-sm text-muted-foreground py-4">
                                No policies have been updated recently.
                            </li>
                        )}
                    </ul>
                </ScrollArea>
            </CardContent>
            <CardFooter className="pt-6">
                <Button asChild className="w-full">
                    <Link href="/policies">View All Policies</Link>
                </Button>
            </CardFooter>
        </Card>
    );
}
