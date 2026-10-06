'use client';

import React, { useState } from 'react';
import { Container } from '@/components/common/container';
import { Text } from '@/components/common/text';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { Button } from '@/components/ui/button';
import { useNurtureDueApi, useAllNurtureApi, useNurtureUpcomingApi, useNurtureSnoozedApi, useCompleteNurtureApi, useExitNurtureApi } from '@/hooks/http-api/nurture/useNurtureApi';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { MoreHorizontal, Phone, Mail, Calendar, CheckCircle, XCircle } from 'lucide-react';
import { format, isPast, isToday } from 'date-fns';

const NurtureQueue = () => {
    const [activeTab, setActiveTab] = useState<'due' | 'all' | 'upcoming' | 'snoozed'>('due');
    const [selectedNurture, setSelectedNurture] = useState<any>(null);

    const { data: dueData, isLoading: isLoadingDue } = useNurtureDueApi();
    const { data: allData, isLoading: isLoadingAll } = useAllNurtureApi();
    const { data: upcomingData, isLoading: isLoadingUpcoming } = useNurtureUpcomingApi();
    const { data: snoozedData, isLoading: isLoadingSnoozed } = useNurtureSnoozedApi();

    const completeMutation = useCompleteNurtureApi();
    const exitMutation = useExitNurtureApi();

    const getData = () => {
        if (activeTab === 'due') return { data: dueData, isLoading: isLoadingDue };
        if (activeTab === 'all') return { data: allData, isLoading: isLoadingAll };
        if (activeTab === 'upcoming') return { data: upcomingData, isLoading: isLoadingUpcoming };
        if (activeTab === 'snoozed') return { data: snoozedData, isLoading: isLoadingSnoozed };
        return { data: undefined, isLoading: false };
    };

    const { data, isLoading } = getData();

    const handleComplete = (id: number) => {
        completeMutation.mutate(id);
    };

    const handleExit = (id: number) => {
        exitMutation.mutate({ id, reason: 'Manually exited' });
    };

    const getRecommendation = (nurture: any) => {
        if (!nurture.nextNurtureAt) return 'Set next action';
        const nextDate = new Date(nurture.nextNurtureAt);
        if (isPast(nextDate) && !isToday(nextDate)) return 'Overdue! Follow up immediately';
        if (isToday(nextDate)) return 'Contact today';
        return 'Wait';
    };

    return (
        <Container className="w-full h-full flex flex-col p-6 space-y-6">
            <div>
                <Text weight="medium" size="xl">Nurture Queue</Text>
                <Text color="muted">Keep future opportunities moving without losing track of them.</Text>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                <Card className="p-4 flex flex-col items-center justify-center">
                    <Text size="xl" weight="semibold">{dueData?.total || 0}</Text>
                    <Text size="sm" color="muted">Due Today/Overdue</Text>
                </Card>
                <Card className="p-4 flex flex-col items-center justify-center">
                    <Text size="xl" weight="semibold">{upcomingData?.total || 0}</Text>
                    <Text size="sm" color="muted">Upcoming</Text>
                </Card>
                <Card className="p-4 flex flex-col items-center justify-center">
                    <Text size="xl" weight="semibold">{snoozedData?.total || 0}</Text>
                    <Text size="sm" color="muted">Snoozed</Text>
                </Card>
                <Card className="p-4 flex flex-col items-center justify-center">
                    <Text size="xl" weight="semibold">{allData?.items.filter(i => i.priority === 'HIGH').length || 0}</Text>
                    <Text size="sm" color="muted">High Priority</Text>
                </Card>
            </div>

            <div className="flex items-center space-x-2 border-b">
                {(['due', 'upcoming', 'snoozed', 'all'] as const).map(tab => (
                    <Button
                        key={tab}
                        variant={activeTab === tab ? 'default' : 'ghost'}
                        onClick={() => setActiveTab(tab)}
                        className="rounded-none border-b-2 border-transparent data-[state=active]:border-primary"
                        data-state={activeTab === tab ? 'active' : 'inactive'}
                    >
                        {tab.charAt(0).toUpperCase() + tab.slice(1)}
                    </Button>
                ))}
            </div>

            <Card className="flex-1 overflow-hidden">
                {isLoading ? (
                    <div className="p-8 flex justify-center"><Spinner /></div>
                ) : data?.items?.length === 0 ? (
                    <div className="p-12 text-center">
                        <Text size="lg" weight="medium" className="mb-2">You're all caught up.</Text>
                        <Text color="muted">No nurture contacts need attention right now in this view.</Text>
                    </div>
                ) : (
                    <div className="overflow-auto max-h-[600px]">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Contact / Deal</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead>Priority</TableHead>
                                    <TableHead>Score</TableHead>
                                    <TableHead>Next Nurture</TableHead>
                                    <TableHead>Recommended Action</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data?.items?.map((item) => (
                                    <TableRow key={item.id} className="cursor-pointer hover:bg-muted/50" onClick={() => setSelectedNurture(item)}>
                                        <TableCell>
                                            <Text weight="medium">
                                                {item.contact ? `${item.contact.firstName} ${item.contact.lastName}` : (item.deal ? item.deal.name : 'Unknown')}
                                            </Text>
                                            <Text size="sm" color="muted">{item.company?.name}</Text>
                                        </TableCell>
                                        <TableCell>{item.reason || 'Not specified'}</TableCell>
                                        <TableCell>
                                            <span className={`px-2 py-1 rounded text-xs ${item.priority === 'HIGH' ? 'bg-red-100 text-red-700' : 'bg-gray-100'}`}>
                                                {item.priority}
                                            </span>
                                        </TableCell>
                                        <TableCell>{item.score}</TableCell>
                                        <TableCell>
                                            {item.nextNurtureAt ? format(new Date(item.nextNurtureAt), 'MMM d, yyyy') : '-'}
                                        </TableCell>
                                        <TableCell>
                                            <Text size="sm" weight="medium" className="text-primary">{getRecommendation(item)}</Text>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="ghost" size="icon" onClick={e => e.stopPropagation()}><MoreHorizontal className="w-4 h-4" /></Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}>
                                                        <CheckCircle className="w-4 h-4 mr-2" /> Complete Nurture
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem onClick={(e) => { e.stopPropagation(); handleExit(item.id); }}>
                                                        <XCircle className="w-4 h-4 mr-2" /> Exit Nurture
                                                    </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                )}
            </Card>

            <Sheet open={!!selectedNurture} onOpenChange={(open) => !open && setSelectedNurture(null)}>
                <SheetContent className="w-[400px] sm:w-[540px]">
                    <SheetHeader>
                        <SheetTitle>Nurture Details</SheetTitle>
                    </SheetHeader>
                    {selectedNurture && (
                        <div className="mt-6 space-y-6">
                            <div>
                                <Text size="xl" weight="semibold">
                                    {selectedNurture.contact ? `${selectedNurture.contact.firstName} ${selectedNurture.contact.lastName}` : (selectedNurture.deal ? selectedNurture.deal.name : 'Unknown')}
                                </Text>
                                {selectedNurture.company && <Text color="muted">{selectedNurture.company.name}</Text>}
                            </div>

                            <div className="flex space-x-2">
                                <Button size="sm" variant="outline"><Phone className="w-4 h-4 mr-2" /> Call</Button>
                                <Button size="sm" variant="outline"><Mail className="w-4 h-4 mr-2" /> Email</Button>
                                <Button size="sm" variant="outline"><Calendar className="w-4 h-4 mr-2" /> Snooze</Button>
                            </div>

                            <Card className="p-4 bg-muted/50">
                                <Text weight="medium" className="mb-2">Why Nurture?</Text>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Text size="sm" color="muted">Reason</Text>
                                        <Text size="sm">{selectedNurture.reason || 'None'}</Text>
                                    </div>
                                    <div>
                                        <Text size="sm" color="muted">Priority</Text>
                                        <Text size="sm">{selectedNurture.priority}</Text>
                                    </div>
                                    <div>
                                        <Text size="sm" color="muted">Score</Text>
                                        <Text size="sm">{selectedNurture.score}</Text>
                                    </div>
                                    <div>
                                        <Text size="sm" color="muted">Next Action</Text>
                                        <Text size="sm">{selectedNurture.nextNurtureAt ? format(new Date(selectedNurture.nextNurtureAt), 'MMM d, yyyy') : '-'}</Text>
                                    </div>
                                </div>
                            </Card>

                            <div>
                                <Text weight="medium" className="mb-2">Recommended Action</Text>
                                <Text size="sm" className="bg-primary/10 text-primary p-3 rounded-md">
                                    {getRecommendation(selectedNurture)}
                                </Text>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </Container>
    );
};

export default NurtureQueue;
