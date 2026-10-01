'use client';

import React, { useEffect } from 'react';

import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import z from 'zod';

import { FormContainer } from '@/components/common/form';
import { FormDatePicker } from '@/components/common/form/input-fields/form-date-picker';
import { FormSearchableSelect } from '@/components/common/form/input-fields/form-searchable-select';
import { FormTextInput } from '@/components/common/form/input-fields/form-text-input';
import { Text } from '@/components/common/text';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogFooter, DialogTitle } from '@/components/ui/dialog';
import { CLOSED_LOST_REASON_LIST } from '@/constants/crm';
import { useDealUpdateApi } from '@/hooks/http-api/deals/useDealUpdateApi';
import { buildUtcDate } from '@/utils/date';

const wonSchema = z.object({
    amount: z.string().min(1, 'Final value is required'),
    currency: z.array(z.object({ value: z.string().min(1), label: z.string().min(1) })).min(1, 'Currency is required'),
    contractDate: z.string().min(1, 'Contract date is required'),
});

const lostSchema = z.object({
    closedLostReason: z.array(z.object({ value: z.string().min(1), label: z.string().min(1) })).min(1, 'Loss reason is required'),
    disqualificationNotes: z.string().optional(),
});

interface IProps {
    mode: 'won' | 'lost' | null;
    dealId: string | number;
    stageId: number | null;
    defaultAmount?: number;
    defaultCurrency?: string;
    onClose: () => void;
}

/**
 * Captured when a deal is dragged/selected into a terminal stage:
 * - Closed Won requires the final value + contract date.
 * - Closed Lost requires the loss reason (so we can learn from it).
 */
const DealStageCloseDialog = ({ mode, dealId, stageId, defaultAmount, defaultCurrency, onClose }: IProps) => {
    const isWon = mode === 'won';

    const wonForm = useForm<z.infer<typeof wonSchema>>({
        resolver: zodResolver(wonSchema),
        defaultValues: {
            amount: defaultAmount != null ? String(defaultAmount) : '',
            currency: defaultCurrency ? [{ label: defaultCurrency, value: defaultCurrency }] : [],
            contractDate: '',
        },
    });

    const lostForm = useForm<z.infer<typeof lostSchema>>({
        resolver: zodResolver(lostSchema),
        defaultValues: { closedLostReason: [], disqualificationNotes: '' },
    });

    const { mutate: handleDealUpdate, isPending } = useDealUpdateApi({ onSuccess: () => onClose() });

    useEffect(() => {
        if (mode === 'won') {
            wonForm.reset({
                amount: defaultAmount != null ? String(defaultAmount) : '',
                currency: defaultCurrency ? [{ label: defaultCurrency, value: defaultCurrency }] : [],
                contractDate: '',
            });
        }
        if (mode === 'lost') {
            lostForm.reset({ closedLostReason: [], disqualificationNotes: '' });
        }
    }, [mode]);

    const submitWon = (values: z.infer<typeof wonSchema>) => {
        if (!stageId) {return;}
        handleDealUpdate({
            id: Number(dealId),
            stageId,
            amount: parseInt(values.amount, 10),
            currency: values.currency[0]?.value,
            contractDate: buildUtcDate(values.contractDate).toISOString(),
        });
    };

    const submitLost = (values: z.infer<typeof lostSchema>) => {
        if (!stageId) {return;}
        handleDealUpdate({
            id: Number(dealId),
            stageId,
            closedLostReason: values.closedLostReason[0]?.value,
        });
    };

    return (
        <Dialog open={mode != null} onOpenChange={(open) => !open && onClose()}>
            <DialogContent className="max-w-md">
                <DialogTitle>{isWon ? 'Close Won 🏆' : 'Close Lost'}</DialogTitle>
                {isWon ? (
                    <FormContainer
                        methods={wonForm}
                        onSubmit={wonForm.handleSubmit(submitWon)}
                        footer={
                            <DialogFooter className="w-full">
                                <Button type="button" variant="outline" onClick={onClose} className="mr-2">
                                    Cancel
                                </Button>
                                <Button loading={isPending} type="submit">
                                    Mark as Won
                                </Button>
                            </DialogFooter>
                        }
                    >
                        <Text variant="caption" color="secondary" className="mb-2">
                            Capture the final value and contract date before closing this deal as won.
                        </Text>
                        <FormTextInput
                            form={wonForm}
                            name="amount"
                            label="Final Value"
                            placeholder="Enter final deal value"
                            required
                        />
                        <FormSearchableSelect
                            form={wonForm}
                            name="currency"
                            label="Currency"
                            placeholder="Select currency"
                            options={[
                                { label: 'INR', value: 'INR' },
                                { label: 'USD', value: 'USD' },
                            ]}
                            mode="single"
                            allowClear={false}
                            required
                        />
                        <FormDatePicker
                            form={wonForm}
                            name="contractDate"
                            label="Contract Date"
                            placeholder="Select contract date"
                            required
                        />
                    </FormContainer>
                ) : (
                    <FormContainer
                        methods={lostForm}
                        onSubmit={lostForm.handleSubmit(submitLost)}
                        footer={
                            <DialogFooter className="w-full">
                                <Button type="button" variant="outline" onClick={onClose} className="mr-2">
                                    Cancel
                                </Button>
                                <Button loading={isPending} type="submit">
                                    Mark as Lost
                                </Button>
                            </DialogFooter>
                        }
                    >
                        <Text variant="caption" color="secondary" className="mb-2">
                            Why did this deal not work out? We use this to learn.
                        </Text>
                        <FormSearchableSelect
                            form={lostForm}
                            name="closedLostReason"
                            label="Loss Reason"
                            placeholder="Select loss reason"
                            options={[...CLOSED_LOST_REASON_LIST]}
                            mode="single"
                            allowClear={false}
                            required
                        />
                    </FormContainer>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default DealStageCloseDialog;
