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
import { MoreHorizontal, Phone, Mail, Calendar, CheckCircle, XCircle, HeartPulse, Clock, Sparkles } from 'lucide-react';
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
        if (isPast(nextDate) && !isToday(nextDate)) return 'Overdue: Follow up immediately';
        if (isToday(nextDate)) return 'Contact today';
        return 'Cadence waiting';
    };

    return (
        <div className="w-full flex flex-col space-y-6">
            {/* Customer.io Architectural Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-2 border-b border-charcoal-100">
                <div>
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
                        <HeartPulse className="w-3.5 h-3.5 text-spruce-700" />
                        Relationship Health & Resuscitation
                    </div>
                    <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
                        Algorithmic Nurture & Touchpoint Cadence
                    </h1>
                    <p className="text-sm text-spruce-600 mt-1.5 max-w-2xl leading-relaxed">
                        Automated relationship resuscitation queue. Surface at-risk connections, manage smart follow-up intervals, and prevent deal decay.
                    </p>
                </div>
            </div>

            {/* Customer.io Metric Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:border-spruce-300 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Due Today / Overdue</span>
                        <div className="w-6 h-6 rounded-[2px] bg-zest-blush text-zest-700 flex items-center justify-center">
                            <Clock className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-spruce-900 mt-2 font-display">{dueData?.total || 0}</div>
                    <div className="text-[11px] text-zest-700 mt-1.5 flex items-center gap-1.5 font-medium">
                        <span className="w-1.5 h-1.5 rounded-full bg-zest-600"></span>
                        Requires immediate touchpoint
                    </div>
                </div>

                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:border-spruce-300 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Upcoming Cadence</span>
                        <div className="w-6 h-6 rounded-[2px] bg-wave-frost text-wave-700 flex items-center justify-center">
                            <Calendar className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-spruce-900 mt-2 font-display">{upcomingData?.total || 0}</div>
                    <div className="text-[11px] text-spruce-500 mt-1.5">Scheduled next 7-14 days</div>
                </div>

                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:border-spruce-300 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">Snoozed Queue</span>
                        <div className="w-6 h-6 rounded-[2px] bg-charcoal-mist text-spruce-700 flex items-center justify-center">
                            <Clock className="w-3.5 h-3.5" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-spruce-900 mt-2 font-display">{snoozedData?.total || 0}</div>
                    <div className="text-[11px] text-spruce-500 mt-1.5">Intentionally delayed</div>
                </div>

                <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 transition-all duration-200 hover:border-spruce-300 shadow-2xs">
                    <div className="flex items-center justify-between">
                        <span className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600">High Priority Tier</span>
                        <div className="w-6 h-6 rounded-[2px] bg-verdant-whisper text-spruce-900 flex items-center justify-center">
                            <Sparkles className="w-3.5 h-3.5 text-spruce-700" />
                        </div>
                    </div>
                    <div className="text-2xl font-bold text-spruce-900 mt-2 font-display">
                        {allData?.items.filter(i => i.priority === 'HIGH').length || 0}
                    </div>
                    <div className="text-[11px] text-spruce-500 mt-1.5">High ARR account weighting</div>
                </div>
            </div>

            {/* Pill Filter Navigation */}
            <div className="flex items-center gap-2">
                {(['due', 'upcoming', 'snoozed', 'all'] as const).map(tab => {
                    const isActive = activeTab === tab;
                    const labels: Record<string, string> = {
                        due: 'Due Today',
                        upcoming: 'Upcoming',
                        snoozed: 'Snoozed',
                        all: 'All Contacts',
                    };
                    const count =
                        tab === 'due' ? dueData?.total :
                        tab === 'upcoming' ? upcomingData?.total :
                        tab === 'snoozed' ? snoozedData?.total :
                        allData?.total;

                    return (
                        <button
                            key={tab}
                            type="button"
                            onClick={() => setActiveTab(tab)}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-[4px] text-xs font-medium transition-all duration-150 cursor-pointer ${
                                isActive 
                                    ? 'bg-spruce-900 text-pure-white shadow-xs' 
                                    : 'bg-pure-white text-spruce-700 border border-charcoal-100 hover:border-spruce-300 hover:text-spruce-900'
                            }`}
                        >
                            <span>{labels[tab]}</span>
                            {count !== undefined && (
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded-full ${
                                    isActive ? 'bg-pure-white/20 text-pure-white' : 'bg-charcoal-100 text-spruce-600'
                                }`}>
                                    {count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>

            {/* Table Card */}
            <div className="w-full bg-pure-white rounded-[2px] border border-charcoal-100 overflow-hidden">
                {isLoading ? (
                    <div className="p-12 flex justify-center"><Spinner /></div>
                ) : data?.items?.length === 0 ? (
                    <div className="p-16 text-center">
                        <div className="w-12 h-12 rounded-full bg-verdant-100 text-verdant-800 flex items-center justify-center mx-auto mb-3">
                            <CheckCircle className="w-6 h-6 text-verdant-700" />
                        </div>
                        <h3 className="text-lg font-normal text-spruce-950 font-display">Queue Complete</h3>
                        <p className="text-sm text-spruce-700 mt-1 max-w-sm mx-auto font-light">
                            No contacts require resuscitation in this view. All relationship cadences are currently on schedule.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <Table>
                            <TableHeader className="bg-charcoal-mist/60">
                                <TableRow className="border-b border-charcoal-100 hover:bg-transparent">
                                    <TableHead className="text-[11px] font-medium uppercase tracking-wider text-spruce-700">Contact / Deal</TableHead>
                                    <TableHead className="text-[11px] font-medium uppercase tracking-wider text-spruce-700">Cadence Trigger</TableHead>
                                    <TableHead className="text-[11px] font-medium uppercase tracking-wider text-spruce-700">Priority</TableHead>
                                    <TableHead className="text-[11px] font-medium uppercase tracking-wider text-spruce-700">Health Score</TableHead>
                                    <TableHead className="text-[11px] font-medium uppercase tracking-wider text-spruce-700">Next Action Date</TableHead>
                                    <TableHead className="text-[11px] font-medium uppercase tracking-wider text-spruce-700">Algorithmic Guidance</TableHead>
                                    <TableHead className="text-right text-[11px] font-medium uppercase tracking-wider text-spruce-700">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {data?.items?.map((item) => (
                                    <TableRow 
                                        key={item.id} 
                                        className="cursor-pointer border-b border-charcoal-100 last:border-0 hover:bg-cream-100/50 transition-colors" 
                                        onClick={() => setSelectedNurture(item)}
                                    >
                                        <TableCell>
                                            <div className="font-[475] text-sm text-spruce-950">
                                                {item.contact ? `${item.contact.firstName} ${item.contact.lastName}` : (item.deal ? item.deal.name : 'Unknown')}
                                            </div>
                                            <div className="text-xs text-spruce-600 font-light">{item.company?.name || 'Independent Account'}</div>
                                        </TableCell>
                                        <TableCell className="text-xs text-spruce-800">{item.reason || 'Quarterly Check-in'}</TableCell>
                                        <TableCell>
                                            <span className={`inline-flex items-center px-2 py-0.5 rounded-[2px] text-[11px] font-medium ${
                                                item.priority === 'HIGH' 
                                                    ? 'bg-zest-blush text-zest-800 border border-zest-200' 
                                                    : 'bg-charcoal-mist text-spruce-800 border border-charcoal-200'
                                            }`}>
                                                {item.priority}
                                            </span>
                                        </TableCell>
                                        <TableCell>
                                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[2px] bg-verdant-whisper text-spruce-900 border border-verdant-200 text-xs font-mono">
                                                <Sparkles className="w-2.5 h-2.5 text-verdant-700" />
                                                {item.score}
                                            </div>
                                        </TableCell>
                                        <TableCell className="text-xs text-spruce-800 font-mono">
                                            {item.nextNurtureAt ? format(new Date(item.nextNurtureAt), 'MMM d, yyyy') : '—'}
                                        </TableCell>
                                        <TableCell>
                                            <span className="inline-flex items-center px-2.5 py-1 rounded-[2px] text-xs font-[475] bg-verdant-100/70 text-spruce-950 border border-verdant-300">
                                                {getRecommendation(item)}
                                            </span>
                                        </TableCell>
                                        <TableCell className="text-right">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="icon" 
                                                        className="h-8 w-8 rounded-full hover:bg-spruce-100" 
                                                        onClick={e => e.stopPropagation()}
                                                    >
                                                        <MoreHorizontal className="w-4 h-4 text-spruce-700" />
                                                    </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end" className="rounded-[2px] border-charcoal-100">
                                                    <DropdownMenuItem 
                                                        className="text-xs font-[475]"
                                                        onClick={(e) => { e.stopPropagation(); handleComplete(item.id); }}
                                                    >
                                                        <CheckCircle className="w-4 h-4 mr-2 text-verdant-600" /> Complete Touchpoint
                                                    </DropdownMenuItem>
                                                    <DropdownMenuItem 
                                                        className="text-xs font-[475] text-zest-800"
                                                        onClick={(e) => { e.stopPropagation(); handleExit(item.id); }}
                                                    >
                                                        <XCircle className="w-4 h-4 mr-2 text-zest-700" /> Exit Nurture Cadence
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
            </div>

            {/* Customer.io Slide-over Sheet */}
            <Sheet open={!!selectedNurture} onOpenChange={(open) => !open && setSelectedNurture(null)}>
                <SheetContent className="w-[400px] sm:w-[540px] bg-pure-white p-6 border-l border-charcoal-100">
                    <SheetHeader className="pb-4 border-b border-charcoal-100">
                        <div className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">Nurture Details</div>
                        <SheetTitle className="text-2xl font-normal text-spruce-950 font-display mt-1">
                            {selectedNurture?.contact ? `${selectedNurture.contact.firstName} ${selectedNurture.contact.lastName}` : (selectedNurture?.deal ? selectedNurture.deal.name : 'Unknown')}
                        </SheetTitle>
                        {selectedNurture?.company && (
                            <p className="text-xs text-spruce-700 font-light">{selectedNurture.company.name}</p>
                        )}
                    </SheetHeader>
                    {selectedNurture && (
                        <div className="mt-6 space-y-6">
                            <div className="flex space-x-2">
                                <Button size="sm" variant="outline" className="rounded-full gap-1.5 text-xs font-[475]">
                                    <Phone className="w-3.5 h-3.5" /> Call
                                </Button>
                                <Button size="sm" variant="outline" className="rounded-full gap-1.5 text-xs font-[475]">
                                    <Mail className="w-3.5 h-3.5" /> Email
                                </Button>
                                <Button size="sm" variant="outline" className="rounded-full gap-1.5 text-xs font-[475]">
                                    <Calendar className="w-3.5 h-3.5" /> Reschedule
                                </Button>
                            </div>

                            <div className="p-4 rounded-[2px] bg-cream-100/60 border border-charcoal-100">
                                <div className="text-xs font-medium uppercase tracking-wider text-spruce-700 mb-3">Cadence Intelligence</div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <div className="text-[11px] text-spruce-600">Trigger Reason</div>
                                        <div className="text-sm font-[475] text-spruce-950 mt-0.5">{selectedNurture.reason || 'Periodic Review'}</div>
                                    </div>
                                    <div>
                                        <div className="text-[11px] text-spruce-600">Priority Tier</div>
                                        <div className="text-sm font-[475] text-spruce-950 mt-0.5">{selectedNurture.priority}</div>
                                    </div>
                                    <div>
                                        <div className="text-[11px] text-spruce-600">Health Index</div>
                                        <div className="text-sm font-[475] text-spruce-950 mt-0.5 font-mono">{selectedNurture.score}</div>
                                    </div>
                                    <div>
                                        <div className="text-[11px] text-spruce-600">Target Contact Date</div>
                                        <div className="text-sm font-[475] text-spruce-950 mt-0.5 font-mono">
                                            {selectedNurture.nextNurtureAt ? format(new Date(selectedNurture.nextNurtureAt), 'MMM d, yyyy') : '—'}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <div className="text-xs font-medium uppercase tracking-wider text-spruce-700 mb-2">Prescribed Next Step</div>
                                <div className="p-3.5 rounded-[2px] bg-verdant-100/60 border border-verdant-300 text-sm font-[475] text-spruce-950">
                                    {getRecommendation(selectedNurture)}
                                </div>
                            </div>

                            <div className="pt-4 border-t border-charcoal-100 flex gap-2">
                                <Button
                                    fullWidth
                                    className="rounded-full bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
                                    onClick={() => {
                                        handleComplete(selectedNurture.id);
                                        setSelectedNurture(null);
                                    }}
                                >
                                    Mark Touchpoint Complete
                                </Button>
                            </div>
                        </div>
                    )}
                </SheetContent>
            </Sheet>
        </div>
    );
};

export default NurtureQueue;
