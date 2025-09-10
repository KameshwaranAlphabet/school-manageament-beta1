
import type { Announcement, Role } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { format } from 'date-fns';
import { Avatar, AvatarFallback, AvatarImage } from '../ui/avatar';
import { Button } from '../ui/button';
import { Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '../ui/alert-dialog';
import { getUserInitials, getUserColor } from '@/lib/utils';


interface AnnouncementDialogProps {
    announcement: Announcement;
    isOpen: boolean;
    onClose: () => void;
    onDelete: (announcementId: string) => void;
    userRole?: Role;
}

export function AnnouncementDialog({ announcement, isOpen, onClose, onDelete, userRole }: AnnouncementDialogProps) {
    
    const handleDelete = () => {
        onDelete(announcement.id);
    }
    
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                    <DialogTitle className="text-2xl">{announcement.title}</DialogTitle>
                    <div className="flex items-center gap-2 pt-2 text-sm text-muted-foreground">
                         <Avatar className="h-8 w-8">
                            <AvatarImage src={announcement.authorAvatar} />
                            <AvatarFallback className={getUserColor(announcement.author)}>{getUserInitials(announcement.author)}</AvatarFallback>
                        </Avatar>
                        <div>
                            <span className="font-semibold text-foreground">{announcement.author}</span>
                            <div>{format(announcement.createdAt, 'PPP')}</div>
                        </div>
                    </div>
                </DialogHeader>
                <div className="py-4 max-h-[60vh] overflow-y-auto">
                    <p className="whitespace-pre-wrap text-foreground/90">{announcement.content}</p>

                </div>
                <DialogFooter>
                    {userRole === 'admin' && (
                        <AlertDialog>
                            <AlertDialogTrigger asChild>
                                <Button variant="destructive" data-testid="delete-announcement-button">
                                    <Trash2 className="mr-2 h-4 w-4"/>
                                    Delete
                                </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                                <AlertDialogHeader>
                                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                    <AlertDialogDescription>
                                        This action cannot be undone. This will permanently delete this announcement.
                                    </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                                    <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90">
                                        Delete
                                    </AlertDialogAction>
                                </AlertDialogFooter>
                            </AlertDialogContent>
                        </AlertDialog>
                    )}
                     <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
