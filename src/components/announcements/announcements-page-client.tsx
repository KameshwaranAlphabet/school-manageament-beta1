

"use client";

import { useState, useMemo, useEffect } from 'react';
import type { Announcement, SchoolClass, AnnouncementCategory } from '@/types';
import { useAuth } from '@/hooks/use-auth';
import { deleteAnnouncement, getAnnouncements } from '@/lib/announcements';
import { PostAnnouncementForm } from './post-announcement-form';
import { AnnouncementsList } from './announcements-list';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useRouter } from 'next/navigation';
import { AnnouncementDialog } from './announcement-dialog';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface AnnouncementsPageClientProps {
    initialAnnouncements: Announcement[];
    initialClasses: SchoolClass[];
}

const CATEGORIES: AnnouncementCategory[] = ["Academics", "Sports", "Events", "General", "IT"];


export function AnnouncementsPageClient({ initialAnnouncements, initialClasses }: AnnouncementsPageClientProps) {
    const { user } = useAuth();
    const router = useRouter();
    const { toast } = useToast();
    const [announcements, setAnnouncements] = useState(initialAnnouncements);
    const [isPostDialogOpen, setIsPostDialogOpen] = useState(false);
    const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
    const [selectedCategory, setSelectedCategory] = useState<AnnouncementCategory | 'All'>('All');
    
    const canPostAnnouncement = useMemo(() => {
        if (!user) return false;
        if (user.role === 'admin') return true;
        if (user.role === 'staff' && user.canPostAnnouncements) return true;
        return false;
    }, [user]);

    const filteredAnnouncements = useMemo(() => {
        if (!user) return [];

        let roleFiltered = announcements.filter(ann => {
            if (user.role === 'admin' || ann.targetType === 'school') return true;
            if (ann.targetType === 'staff' && (user.role === 'staff' || user.role === 'admin')) return true;
            
            if (user.role === 'student' || user.role === 'staff') {
                const userGrades = initialClasses
                    .filter(c => (user.classIds || []).includes(c.id))
                    .map(c => c.grade)
                    .filter(Boolean) as string[];
                
                const userDepartments = initialClasses
                    .filter(c => (user.classIds || []).includes(c.id))
                    .map(c => c.department)
                    .filter(Boolean);

                if (ann.targetType === 'grade' && ann.targetValues) {
                     return ann.targetValues.some(val => userGrades.includes(val));
                }
                if (ann.targetType === 'department' && ann.targetValues) {
                    return ann.targetValues.some(val => userDepartments.includes(val as any));
                }
            }
            
            return false;
        });
        
        if (selectedCategory === 'All') {
            return roleFiltered;
        }

        return roleFiltered.filter(ann => ann.category === selectedCategory);

    }, [announcements, user, initialClasses, selectedCategory]);

    const refreshAnnouncements = async () => {
        const updatedAnnouncements = await getAnnouncements();
        setAnnouncements(updatedAnnouncements);
    }

    const handleAnnouncementPosted = async () => {
        setIsPostDialogOpen(false);
        await refreshAnnouncements();
    };

    const handleViewAnnouncement = (announcement: Announcement) => {
        setSelectedAnnouncement(announcement);
    }
    
    const closeViewDialog = () => {
        setSelectedAnnouncement(null);
    }

    const handleDelete = async (announcementId: string) => {
        try {
            await deleteAnnouncement(announcementId);
            await refreshAnnouncements();
            closeViewDialog();
            toast({
                title: "Announcement Deleted",
                description: "The announcement has been successfully removed.",
            })
        } catch (error) {
             toast({
                variant: "destructive",
                title: "Delete Failed",
                description: "Could not delete the announcement. Please try again.",
            })
        }
    }


    return (
        <>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-8">
                <div className="flex items-center gap-2 p-1 rounded-full bg-muted border flex-wrap">
                     <Button 
                        variant={selectedCategory === 'All' ? 'primary' : 'ghost'}
                        onClick={() => setSelectedCategory('All')}
                        className={cn(
                            "rounded-full h-8 px-4 text-sm",
                             selectedCategory === 'All' && "bg-primary text-primary-foreground hover:bg-primary/90"
                        )}
                    >
                        All
                    </Button>
                    {CATEGORIES.map(category => (
                        <Button 
                            key={category}
                            variant={selectedCategory === category ? 'primary' : 'ghost'}
                            onClick={() => setSelectedCategory(category)}
                             className={cn(
                                "rounded-full h-8 px-4 text-sm",
                                selectedCategory === category && "bg-primary text-primary-foreground hover:bg-primary/90"
                            )}
                        >
                            {category}
                        </Button>
                    ))}
                </div>

                {canPostAnnouncement && (
                     <Dialog open={isPostDialogOpen} onOpenChange={setIsPostDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="mr-2 h-4 w-4" />
                                New Announcement
                            </Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-lg">
                            <DialogHeader>
                                <DialogTitle>Post a New Announcement</DialogTitle>
                                <DialogDescription>
                                    Select the audience and category for your announcement.
                                </DialogDescription>
                            </DialogHeader>
                            <PostAnnouncementForm 
                                onAnnouncementPosted={handleAnnouncementPosted} 
                                classes={initialClasses} 
                            />
                        </DialogContent>
                    </Dialog>
                )}
            </div>
            <AnnouncementsList announcements={filteredAnnouncements} onReadMore={handleViewAnnouncement} />

            {selectedAnnouncement && (
                 <AnnouncementDialog 
                    announcement={selectedAnnouncement}
                    isOpen={!!selectedAnnouncement}
                    onClose={closeViewDialog}
                    onDelete={handleDelete}
                    userRole={user?.role}
                />
            )}
        </>
    );
}
