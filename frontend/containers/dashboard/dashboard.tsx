'use client';

import React from 'react';

import { Container } from '@/components/common/container';
import { Text } from '@/components/common/text';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { CONTACT_STATUS_BADGE_CLASS } from '@/constants/crm';
import { useDashboardStatsApi } from '@/hooks/http-api/dashboard/useDashboardStatsApi';
import { useNurtureContactsApi } from '@/hooks/http-api/dashboard/useNurtureContactsApi';
import { useStaleDealsApi } from '@/hooks/http-api/dashboard/useStaleDealsApi';
import { formatAmount } from '@/utils/currency';
import { formatDateAndTime } from '@/utils/date';

const Dashboard = () => {
    const { data: stats, isLoading: statsLoading } = useDashboardStatsApi();
    const { data: nurtureData, isLoading: nurtureLoading } = useNurtureContactsApi();
    const { data: staleData, isLoading: staleLoading } = useStaleDealsApi();

    if (statsLoading) {
        return <Spinner variant="center" />;
    }

    return (
        <Container className="w-full h-full">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                <Card>
                    <Text color="muted" size="sm">Total Deals</Text>
                    <Text weight="medium" size="xl">{stats?.totalDeals || 0}</Text>
                </Card>
                <Card>
                    <Text color="muted" size="sm">Open Deals</Text>
                    <Text weight="medium" size="xl">{stats?.openDeals || 0}</Text>
                </Card>
                <Card>
                    <Text color="muted" size="sm">Won Deals</Text>
                    <Text weight="medium" size="xl" className="text-success">{stats?.wonDeals || 0}</Text>
                </Card>
                <Card>
                    <Text color="muted" size="sm">Lost Deals</Text>
                    <Text weight="medium" size="xl" className="text-destructive">{stats?.lostDeals || 0}</Text>
                </Card>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <Card>
                    <Text color="muted" size="sm">Total Contacts</Text>
                    <Text weight="medium" size="xl">{stats?.totalContacts || 0}</Text>
                </Card>
                <Card>
                    <Text color="muted" size="sm">Total Companies</Text>
                    <Text weight="medium" size="xl">{stats?.totalCompanies || 0}</Text>
                </Card>
                <Card>
                    <Text color="muted" size="sm">Pipeline Value</Text>
                    <Text weight="medium" size="xl">{formatAmount(stats?.pipelineValue || 0, 'USD')}</Text>
                </Card>
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <Card>
                    <Text weight="medium" className="mb-4">Nurture Queue</Text>
                    {nurtureLoading ? (
                        <Spinner variant="center" />
                    ) : (
                        <div className="space-y-2">
                            {nurtureData?.contacts?.length === 0 ? (
                                <Text color="muted">No contacts in nurture queue</Text>
                            ) : (
                                nurtureData?.contacts?.map((contact) => (
                                    <div key={contact.id} className="flex justify-between items-center p-2 rounded-md bg-muted/50">
                                        <div>
                                            <Text weight="medium">{contact.firstName} {contact.lastName || ''}</Text>
                                            <Text size="sm" color="muted">{contact.email}</Text>
                                        </div>
                                        <span className={`text-xs px-2 py-1 rounded-md ${CONTACT_STATUS_BADGE_CLASS[contact.contactStatus] || 'bg-muted text-muted-foreground'}`}>
                                            {contact.contactStatus}
                                        </span>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </Card>
                <Card>
                    <Text weight="medium" className="mb-4">Stale Deals (No activity in 30 days)</Text>
                    {staleLoading ? (
                        <Spinner variant="center" />
                    ) : (
                        <div className="space-y-2">
                            {staleData?.deals?.length === 0 ? (
                                <Text color="muted">No stale deals</Text>
                            ) : (
                                staleData?.deals?.map((deal) => (
                                    <div key={deal.id} className="flex justify-between items-center p-2 rounded-md bg-muted/50">
                                        <div>
                                            <Text weight="medium">{deal.name}</Text>
                                            <Text size="sm" color="muted">{deal.stageName} • {formatDateAndTime(deal.updatedAt)}</Text>
                                        </div>
                                        <Text size="sm">{formatAmount(deal.amount || 0, deal.currency || 'USD')}</Text>
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </Card>
            </div>
        </Container>
    );
};

export default Dashboard;
