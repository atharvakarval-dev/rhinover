'use client';

import React from 'react';

import { Container } from '@/components/common/container';
import { Text } from '@/components/common/text';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { CONTACT_STATUS_BADGE_CLASS } from '@/constants/crm';
import { useNurtureContactsApi } from '@/hooks/http-api/dashboard/useNurtureContactsApi';

const NurtureQueue = () => {
    const { data, isLoading } = useNurtureContactsApi();

    if (isLoading) {
        return <Spinner variant="center" />;
    }

    return (
        <Container className="w-full h-full">
            <div className="p-4">
                <Text weight="medium" size="lg" className="mb-4">Nurture Queue</Text>
                <Card>
                    {data?.contacts?.length === 0 ? (
                        <div className="p-4">
                            <Text color="muted">No contacts in nurture queue</Text>
                        </div>
                    ) : (
                        <div className="divide-y">
                            {data?.contacts?.map((contact) => (
                                <div key={contact.id} className="flex justify-between items-center p-4">
                                    <div>
                                        <Text weight="medium">{contact.firstName} {contact.lastName || ''}</Text>
                                        <Text size="sm" color="muted">{contact.email} • {contact.contactNumber || 'No phone'}</Text>
                                        {contact.nurtureReason && (
                                            <Text size="sm" color="muted">Reason: {contact.nurtureReason}</Text>
                                        )}
                                    </div>
                                    <div className="text-right">
                                        <span className={`text-xs px-2 py-1 rounded-md ${CONTACT_STATUS_BADGE_CLASS[contact.contactStatus] || 'bg-muted text-muted-foreground'}`}>
                                            {contact.contactStatus}
                                        </span>
                                        <Text size="sm" color="muted" className="block mt-1">
                                            {contact.marketingTouchCount > 0 ? `${contact.marketingTouchCount} touches` : 'No touches'}
                                        </Text>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </Card>
            </div>
        </Container>
    );
};

export default NurtureQueue;
