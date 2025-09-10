
import type { SchoolPolicy } from '@/types';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '../ui/button';

interface PolicyViewerProps {
    policy: SchoolPolicy;
    isOpen: boolean;
    onClose: () => void;
}

export function PolicyViewer({ policy, isOpen, onClose }: PolicyViewerProps) {
    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="max-w-4xl h-[90vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle className="text-2xl">{policy.title}</DialogTitle>
                    <DialogDescription>{policy.description}</DialogDescription>
                </DialogHeader>
                <div 
                    className="flex-1 w-full h-full my-4 [&>iframe]:w-full [&>iframe]:h-full [&>iframe]:border-0"
                    dangerouslySetInnerHTML={{ __html: policy.iframeEmbedCode }} 
                />
                <DialogFooter>
                     <Button variant="outline" onClick={onClose}>Close</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
