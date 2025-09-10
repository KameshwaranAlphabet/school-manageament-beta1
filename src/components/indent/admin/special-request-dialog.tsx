
"use client";

import { useState, useEffect } from 'react';
import type { SpecialRequestStatus } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { setSpecialRequestStatus } from '@/lib/special-requests';

interface SpecialRequestDialogProps {
    isOpen: boolean;
    onClose: () => void;
    initialStatus: SpecialRequestStatus;
    onStatusChange: (newStatus: SpecialRequestStatus) => void;
}

export function SpecialRequestDialog({ isOpen, onClose, initialStatus, onStatusChange }: SpecialRequestDialogProps) {
    const [status, setStatus] = useState(initialStatus);
    const [isSaving, setIsSaving] = useState(false);
    const { toast } = useToast();

    useEffect(() => {
        setStatus(initialStatus);
    }, [initialStatus, isOpen]);

    const handleSave = async () => {
        setIsSaving(true);
        try {
            await setSpecialRequestStatus(status);
            onStatusChange(status);
            toast({
                title: "Special Request Mode Updated",
                description: `Requests are now ${status.isEnabled ? "ENABLED" : "DISABLED"} for all staff.`,
            });
            onClose();
        } catch (error) {
            toast({
                variant: 'destructive',
                title: 'Update Failed',
                description: 'Could not update the special request status.',
            });
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Special Indent Requests</DialogTitle>
                    <DialogDescription>
                        Temporarily override the Wednesday & Thursday rule to allow staff to place indent orders.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-4">
                    <div className="flex items-center space-x-2">
                        <Switch
                            id="special-request-mode"
                            checked={status.isEnabled}
                            onCheckedChange={(checked) => setStatus(prev => ({ ...prev, isEnabled: checked }))}
                        />
                        <Label htmlFor="special-request-mode" className="text-base">
                            {status.isEnabled ? "Special Request Mode is ON" : "Special Request Mode is OFF"}
                        </Label>
                    </div>
                    <div className="grid w-full gap-1.5">
                        <Label htmlFor="message">Message for Staff (Optional)</Label>
                        <Textarea
                            placeholder="e.g., Please submit your requests for the upcoming science fair by end of day."
                            id="message"
                            value={status.message}
                            onChange={(e) => setStatus(prev => ({ ...prev, message: e.target.value }))}
                        />
                         <p className="text-sm text-muted-foreground">
                           This message will be shown to all staff on the indent request page.
                        </p>
                    </div>
                </div>
                <DialogFooter>
                    <Button variant="outline" onClick={onClose} disabled={isSaving}>Cancel</Button>
                    <Button onClick={handleSave} disabled={isSaving}>
                        {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
