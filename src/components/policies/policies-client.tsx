
"use client";

import { useState, useMemo } from 'react';
import type { SchoolPolicy } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { addPolicy, updatePolicy, deletePolicy } from '@/lib/policies';
import { useToast } from '@/hooks/use-toast';
import { useRouter } from 'next/navigation';
import { PolicyList } from './policy-list';
import { PolicyViewer } from './policy-viewer';
import { PolicyDialog } from './policy-dialog';

interface PoliciesClientProps {
    initialPoliciesByCategory: Record<string, SchoolPolicy[]>;
}

export function PoliciesClient({ initialPoliciesByCategory }: PoliciesClientProps) {
    const { user } = useAuth();
    const { toast } = useToast();
    const router = useRouter();

    const [selectedPolicy, setSelectedPolicy] = useState<SchoolPolicy | null>(null);
    const [isViewerOpen, setIsViewerOpen] = useState(false);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [policyToEdit, setPolicyToEdit] = useState<SchoolPolicy | null>(null);

    const isAdmin = user?.role === 'admin';

    const categories = useMemo(() => {
        return Object.keys(initialPoliciesByCategory).sort();
    }, [initialPoliciesByCategory]);

    const handleViewPolicy = (policy: SchoolPolicy) => {
        setSelectedPolicy(policy);
        setIsViewerOpen(true);
    };

    const handleOpenNewPolicyDialog = () => {
        setPolicyToEdit(null);
        setIsEditorOpen(true);
    };

    const handleEditPolicy = (policy: SchoolPolicy) => {
        setPolicyToEdit(policy);
        setIsEditorOpen(true);
    };

    const handleSavePolicy = async (data: Omit<SchoolPolicy, 'id' | 'createdAt' | 'updatedAt'>) => {
        try {
            if (policyToEdit) {
                await updatePolicy({ ...data, id: policyToEdit.id, createdAt: policyToEdit.createdAt, updatedAt: new Date() });
                toast({ title: "Policy updated!", description: "The policy has been saved." });
            } else {
                await addPolicy(data);
                toast({ title: "Policy created!", description: "The new policy has been added." });
            }
            router.refresh();
        } catch (error) {
            toast({ variant: 'destructive', title: "Save failed", description: "Could not save the policy." });
        } finally {
            setIsEditorOpen(false);
        }
    };

    const handleDeletePolicy = async (policyId: string) => {
        try {
            await deletePolicy(policyId);
            router.refresh();
            toast({ title: "Policy deleted" });
        } catch (error) {
            toast({ variant: 'destructive', title: "Delete failed" });
        }
    };


    return (
        <div className="p-4 md:p-8 space-y-8">
            <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
                <div>
                    <h1 className="text-3xl md:text-4xl font-bold tracking-tight">School Policies</h1>
                    <p className="text-lg text-muted-foreground mt-1">
                        Official guidelines and regulations of the school.
                    </p>
                </div>
                {isAdmin && (
                    <Button onClick={handleOpenNewPolicyDialog}>
                        <Plus className="mr-2 h-4 w-4" />
                        Add Policy
                    </Button>
                )}
            </div>

            {categories.map(category => (
                <Card key={category} className="shadow-md">
                    <CardHeader>
                        <CardTitle>{category}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <PolicyList
                            policies={initialPoliciesByCategory[category]}
                            onView={handleViewPolicy}
                            onEdit={isAdmin ? handleEditPolicy : undefined}
                            onDelete={isAdmin ? handleDeletePolicy : undefined}
                            isAdmin={isAdmin}
                        />
                    </CardContent>
                </Card>
            ))}

            {selectedPolicy && (
                <PolicyViewer
                    policy={selectedPolicy}
                    isOpen={isViewerOpen}
                    onClose={() => setIsViewerOpen(false)}
                />
            )}

            {isEditorOpen && (
                 <PolicyDialog
                    isOpen={isEditorOpen}
                    onClose={() => setIsEditorOpen(false)}
                    onSave={handleSavePolicy}
                    policy={policyToEdit}
                    categories={categories}
                />
            )}
        </div>
    );
}
