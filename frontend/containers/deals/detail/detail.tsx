'use client';

import React from 'react';

import { Archive, Pencil } from 'lucide-react';
import dynamic from "next/dynamic";
import { useParams, useRouter } from 'next/navigation';

import { CustomPropertyEditor } from '@/components/common/custom-property-editor';
import { Icon } from '@/components/common/icon';
import { LabelValue } from '@/components/common/label-value';
import { TabLinks } from '@/components/common/tab-links';
import { Text } from '@/components/common/text';
import DealUpdateForm from "@/components/forms/deal-update-form";
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { DEAL_DETAIL_TABS, DEAL_FORM_FIELDS } from '@/constants/deals';
import { ROUTES } from '@/constants/routes';
import { useDealDetail } from '@/hooks/containers/deals/useDealDetail';
import { useDealArchiveApi } from '@/hooks/http-api/deals/useDealArchiveApi';
import { formatAmount } from '@/utils/currency';
import { formatDateAndTime } from '@/utils/date';
import { NurtureEnrollmentModal } from '@/components/nurture/NurtureEnrollmentModal';

import DealCompanyUpdate from '../components/deal-company-update';
import DealContactRoleUpdate from '../components/deal-contact-role-update';
import DealContactUpdate from '../components/deal-contact-update';
import DealOwnerUpdate from '../components/deal-owner-update';
import { DealPriorities } from '../components/deal-priority/deal-priorities';
import DealStageUpdate from '../components/deal-stage-update';

const EmailsTab = dynamic(() => import("../emails/email-tab"), {
    loading: () => <Spinner variant="center" />,
});

const NotesTab = dynamic(() => import("../notes/notes-tab"), {
    loading: () => <Spinner variant="center" />,
});

const ActivitiesTab = dynamic(() => import("../activities/activities-tab"), {
    loading: () => <Spinner variant="center" />,
});

const TasksTab = dynamic(() => import("../tasks/tasks-tab"), {
    loading: () => <Spinner variant="center" />,
});

const DealsDetail = () => {
    const { activeTabId, data, isLoading } = useDealDetail();
    const params: any = useParams();
    const router = useRouter();
    const { mutate: archiveDeal, isPending: isArchiving } = useDealArchiveApi();
    const [isNurtureModalOpen, setIsNurtureModalOpen] = React.useState(false);

    if (isLoading) {
        return <Spinner variant="center" />
    }

    return (
        <div className="w-full flex flex-col space-y-6">
            {/* Top Deal Header Card */}
            <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                    <div className="space-y-3 flex-1">
                        <div className="text-[11px] font-medium tracking-wide uppercase text-spruce-600">
                            Opportunity Record
                        </div>
                        <DealUpdateForm title='Update Name' update={DEAL_FORM_FIELDS.name}>
                            <h1 className="text-2xl lg:text-3xl font-normal tracking-tight text-spruce-950 font-display cursor-pointer hover:text-spruce-700 transition-colors">
                                {data?.name}
                            </h1>
                        </DealUpdateForm>

                        <div className="flex flex-wrap items-center gap-6 pt-1">
                            <DealUpdateForm title='Update Amount' update={DEAL_FORM_FIELDS.amount}>
                                <div className="cursor-pointer">
                                    <span className="text-xs text-spruce-600 block">Deal Value</span>
                                    <span className="text-lg font-medium text-spruce-950">
                                        {data?.amount ? formatAmount(data?.amount, data?.currency) : '--'}
                                    </span>
                                </div>
                            </DealUpdateForm>

                            <div className="h-8 w-px bg-charcoal-100" />

                            <DealUpdateForm title='Update Close Date' update={DEAL_FORM_FIELDS.closeDate}>
                                <div className="cursor-pointer">
                                    <span className="text-xs text-spruce-600 block">Target Close</span>
                                    <span className="text-sm font-[475] text-spruce-900 font-mono">
                                        {data?.closeDate ? formatDateAndTime(data.closeDate) : '--'}
                                    </span>
                                </div>
                            </DealUpdateForm>

                            <div className="h-8 w-px bg-charcoal-100" />

                            <DealUpdateForm title='Update Next Step' update={DEAL_FORM_FIELDS.nextStep}>
                                <div className="cursor-pointer">
                                    <span className="text-xs text-spruce-600 block">Next Action</span>
                                    <span className="text-sm font-[475] text-spruce-900">
                                        {data?.nextStep || '--'}
                                    </span>
                                </div>
                            </DealUpdateForm>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                        <div className="bg-cream-100/60 p-3 rounded-[2px] border border-charcoal-100">
                            <DealPriorities />
                        </div>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-full text-xs font-[475] border-charcoal-200 hover:border-spruce-700"
                                onClick={() => setIsNurtureModalOpen(true)}
                            >
                                Enroll in Nurture
                            </Button>
                            <Button
                                variant="outline"
                                size="sm"
                                className="rounded-full text-xs font-[475] text-zest-800 border-charcoal-200 hover:border-zest-700"
                                disabled={isArchiving}
                                onClick={() => archiveDeal(Number(params.id), {
                                    onSuccess: () => router.push(ROUTES.DEALS.url),
                                })}
                            >
                                <Icon icon={Archive} size="sm" className="mr-1.5" />
                                Archive Deal
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="h-px bg-charcoal-100 my-4" />

                <div className="flex flex-wrap items-center gap-4">
                    <DealUpdateForm title='Update Pipeline' update={DEAL_FORM_FIELDS.pipeline}>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] bg-spruce-mist border border-spruce-200 cursor-pointer hover:bg-spruce-100 transition-colors">
                            <span className="text-xs text-spruce-600">Pipeline:</span>
                            <span className="text-xs font-medium text-spruce-900">{data?.pipeline.name}</span>
                        </div>
                    </DealUpdateForm>

                    <DealStageUpdate>
                        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[2px] bg-verdant-100/70 border border-verdant-300 cursor-pointer hover:bg-verdant-200/80 transition-colors">
                            <span className="text-xs text-spruce-700">Stage:</span>
                            <span className="text-xs font-medium text-spruce-950">{data?.stage.name}</span>
                        </div>
                    </DealStageUpdate>
                </div>
            </div>
            <div className='flex'>
                <div className='flex-1 mr-4'>
                    <Card className='mb-2'>
                        <Text weight="medium" >Deal Information</Text>
                        <hr className="my-2 " />
                        <LabelValue label='Created On' value={data?.createdAt ? formatDateAndTime(data.createdAt) : ''} className='mb-2' />
                        <DealOwnerUpdate>
                            <LabelValue
                                label='Deal Owner'
                                value={`${data?.owner?.firstName} ${data?.owner?.lastName || ''}`}
                                className='mb-2'
                            />
                        </DealOwnerUpdate>
                        <div className='mt-4'>
                            <div className="flex justify-between items-center">
                                <Text weight="medium" >Next Step</Text>
                                <DealUpdateForm title='Update Next Step' update={DEAL_FORM_FIELDS.nextStep}>
                                    <Icon icon={Pencil} size="xs" className="cursor-pointer" />
                                </DealUpdateForm>
                            </div>
                            <hr className="my-2" />
                            <LabelValue label='Next Step' value={data?.nextStep || '--'} className='mb-2' />
                            <LabelValue label='Next Step Date' value={data?.nextStepDate ? formatDateAndTime(data.nextStepDate) : '--'} className='mb-2' />
                        </div>


                        <div className='mt-4'>
                            <div className="flex justify-between items-center">
                                <Text weight="medium" >Contact(s) Information</Text>
                                <DealContactUpdate>
                                    <Icon icon={Pencil} size="xs" className="cursor-pointer" />
                                </DealContactUpdate>
                            </div>
                            <hr className="my-2 " hidden={data?.contacts?.length === 0} />
                            {data?.contacts.map((contact) => (
                                <div key={contact.id} className="flex items-center justify-between mb-2">
                                    <div>
                                        <LabelValue
                                            label='Name'
                                            value={`${contact.firstName} ${contact.lastName || ''} - ${contact.email}`}
                                        />
                                    </div>
                                    <DealContactRoleUpdate
                                        dealId={params.id}
                                        contactId={contact.id}
                                        currentRole={contact.buyingRole}
                                    >
                                        <span className="text-xs px-2 py-1 rounded-md bg-muted hover:bg-muted/70 cursor-pointer whitespace-nowrap">
                                            {contact.buyingRole || 'Set role'}
                                        </span>
                                    </DealContactRoleUpdate>
                                </div>
                            ))}
                        </div>

                        <div className='mt-4'>
                            <div className="flex justify-between items-center">
                                <Text weight="medium" >Company(ies) Information</Text>
                                <DealCompanyUpdate>
                                    <Icon icon={Pencil} size="xs" className="cursor-pointer" />
                                </DealCompanyUpdate>
                            </div>
                            <hr className="my-2 " hidden={data?.companies?.length === 0} />
                            {data?.companies.map((companies) => (
                                <LabelValue key={companies.id} label='Company Name' value={`${companies.name}`} className='mb-2' />
                            ))}
                        </div>
                    </Card>
                </div>
                <div className="flex flex-col flex-3 pt-1">
                    <TabLinks
                        className='mb-4'
                        tabs={[
                            { id: DEAL_DETAIL_TABS.NOTES, label: 'Notes' },
                            { id: DEAL_DETAIL_TABS.TASKS, label: 'Tasks' },
                            { id: DEAL_DETAIL_TABS.ACTIVITIES, label: 'Activities' },
                            { id: DEAL_DETAIL_TABS.EMAILS, label: 'Emails' },
                        ]}
                    />
                    {activeTabId === DEAL_DETAIL_TABS.ACTIVITIES && <ActivitiesTab />}
                    {activeTabId === DEAL_DETAIL_TABS.NOTES && <NotesTab />}
                    {activeTabId === DEAL_DETAIL_TABS.EMAILS && <EmailsTab />}
                    {activeTabId === DEAL_DETAIL_TABS.TASKS && <TasksTab />}
                </div>
            </div>
            <CustomPropertyEditor objectType="deal" recordId={Number(params.id)} />

            <NurtureEnrollmentModal
                isOpen={isNurtureModalOpen}
                onClose={() => setIsNurtureModalOpen(false)}
                dealId={Number(params.id)}
                defaultName={data?.name}
            />
        </div>
    );
}

export default DealsDetail;
