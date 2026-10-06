'use client';

import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useCreateNurtureApi } from '@/hooks/http-api/nurture/useNurtureApi';
import { Text } from '@/components/common/text';

interface NurtureEnrollmentModalProps {
    isOpen: boolean;
    onClose: () => void;
    contactId?: number;
    companyId?: number;
    dealId?: number;
    defaultName?: string;
}

export const NurtureEnrollmentModal: React.FC<NurtureEnrollmentModalProps> = ({
    isOpen,
    onClose,
    contactId,
    companyId,
    dealId,
    defaultName
}) => {
    const [reason, setReason] = useState('');
    const [priority, setPriority] = useState('MEDIUM');
    const [nextNurtureDate, setNextNurtureDate] = useState('');
    const [notes, setNotes] = useState('');

    const createMutation = useCreateNurtureApi();

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        createMutation.mutate({
            contactId,
            companyId,
            dealId,
            reason,
            priority,
            nextNurtureAt: nextNurtureDate ? new Date(nextNurtureDate).toISOString() : undefined,
            notes
        }, {
            onSuccess: () => {
                onClose();
            }
        });
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[425px]">
                <form onSubmit={handleSubmit}>
                    <DialogHeader>
                        <DialogTitle>Enroll in Nurture</DialogTitle>
                        <DialogDescription>
                            {defaultName ? `Add ${defaultName} to the nurture queue.` : 'Add this record to the nurture queue.'}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                        <div className="grid gap-2">
                            <Text size="sm" weight="medium">Reason</Text>
                            <Input 
                                placeholder="e.g. Not ready yet, budget..." 
                                value={reason} 
                                onChange={e => setReason(e.target.value)} 
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Text size="sm" weight="medium">Priority</Text>
                            <Select value={priority} onValueChange={setPriority}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select priority" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="LOW">Low</SelectItem>
                                    <SelectItem value="MEDIUM">Medium</SelectItem>
                                    <SelectItem value="HIGH">High</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="grid gap-2">
                            <Text size="sm" weight="medium">Next Nurture Date</Text>
                            <Input 
                                type="date" 
                                value={nextNurtureDate} 
                                onChange={e => setNextNurtureDate(e.target.value)} 
                                required
                            />
                        </div>
                        <div className="grid gap-2">
                            <Text size="sm" weight="medium">Notes (Optional)</Text>
                            <Textarea 
                                placeholder="Any additional context..." 
                                value={notes} 
                                onChange={e => setNotes(e.target.value)} 
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button type="button" variant="outline" onClick={onClose} disabled={createMutation.isPending}>
                            Cancel
                        </Button>
                        <Button type="submit" disabled={createMutation.isPending}>
                            {createMutation.isPending ? 'Enrolling...' : 'Start Nurture'}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};
