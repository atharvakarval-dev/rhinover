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
        <div className="w-full h-full">
            <Card className='mb-4'>
                <div className='flex'>
                    <div>
                        <DealUpdateForm title='Update Name' update={DEAL_FORM_FIELDS.name}>
                            <div className="flex justify-between items-center mb-2">
                                <Text weight="medium" color="primary">{data?.name}</Text>
                            </div>
                        </DealUpdateForm>
                        <DealUpdateForm title='Update Amount' update={DEAL_FORM_FIELDS.amount}>
                            <div className='flex'>
                                <LabelValue labelProps={{ size: 'sm' }} direction="horizontal" label="Amount:" value={`${data?.amount ? formatAmount(data?.amount, data?.currency) : '--'}`} />
                            </div>
                        </DealUpdateForm>
                        <DealUpdateForm title='Update Close Date' update={DEAL_FORM_FIELDS.closeDate}>
                            <div className='flex mt-2'>
                                <LabelValue labelProps={{ size: 'sm' }} direction="horizontal" label="Close Date:" value={data?.closeDate ? formatDateAndTime(data.closeDate) : '--'} />
                            </div>
                        </DealUpdateForm>
                        <DealUpdateForm title='Update Next Step' update={DEAL_FORM_FIELDS.nextStep}>
                            <div className='flex mt-2'>
                                <LabelValue labelProps={{ size: 'sm' }} direction="horizontal" label="Next Step:" value={data?.nextStep || '--'} />
                            </div>
                            <div className='flex mt-1'>
                                <LabelValue labelProps={{ size: 'sm' }} direction="horizontal" label="Next Step Date:" value={data?.nextStepDate ? formatDateAndTime(data.nextStepDate) : '--'} />
                            </div>
                        </DealUpdateForm>
                    </div>
                    <div className='flex-1'>
                        <DealPriorities />
                    </div>
                    <div className='flex items-center gap-2'>
                        <Button
                            variant="outline"
                            onClick={() => setIsNurtureModalOpen(true)}
                        >
                            Enroll in Nurture
                        </Button>
                        <Button
                            variant="outline"
                            disabled={isArchiving}
                            onClick={() => archiveDeal(Number(params.id), {
                                onSuccess: () => router.push(ROUTES.DEALS.url),
                            })}
                        >
                            <Icon icon={Archive} size="sm" className="mr-2" />
                            Archive deal
                        </Button>
                    </div>
                </div>
                <hr className="my-4" />
                <div className='flex'>
                    <DealUpdateForm title='Update Pipeline' update={DEAL_FORM_FIELDS.pipeline}>
                        <div className='flex mr-4 hover:text-primary/10'>
                            <LabelValue labelProps={{ size: 'sm' }} valueProps={{ color: 'primary' }} direction="horizontal" label='Pipeline:' value={data?.pipeline.name} />
                        </div>
                    </DealUpdateForm>
                    <DealStageUpdate>
                        <div className='flex'>
                            <LabelValue labelProps={{ size: 'sm' }} valueProps={{ color: 'primary' }} direction="horizontal" label='Stage:' value={data?.stage.name} />
                        </div>
                    </DealStageUpdate>
                </div>
            </Card>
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
                                <Text weight="medium" >Qualification</Text>
                                <DealUpdateForm title='Update Qualification' update={DEAL_FORM_FIELDS.qualification}>
                                    <Icon icon={Pencil} size="xs" className="cursor-pointer" />
                                </DealUpdateForm>
                            </div>
                            <hr className="my-2" />
                            <LabelValue label='Primary Use Case' value={data?.primaryUseCase || '--'} className='mb-2' />
                            <LabelValue label='Pain / Desired Outcome' value={data?.painDesiredOutcome || '--'} className='mb-2' />
                            <LabelValue label='Urgency' value={data?.urgency || '--'} className='mb-2' />
                            <LabelValue label='Decision Maker Access' value={data?.decisionMakerAccess === null || data?.decisionMakerAccess === undefined ? '--' : data.decisionMakerAccess ? 'Yes' : 'No'} className='mb-2' />
                            <LabelValue label='Budget / Strategic Value' value={data?.budgetStrategicValue || '--'} className='mb-2' />
                            <LabelValue label='Partnership Capacity' value={data?.partnershipCapacity || '--'} className='mb-2' />
                        </div>

                        <div className='mt-4'>
                            <div className="flex justify-between items-center">
                                <Text weight="medium" >Technical / Contract</Text>
                                <DealUpdateForm title='Update Technical Details' update={DEAL_FORM_FIELDS.technical}>
                                    <Icon icon={Pencil} size="xs" className="cursor-pointer" />
                                </DealUpdateForm>
                            </div>
                            <hr className="my-2" />
                            <LabelValue label='Systems / Technical Requirements' value={data?.technicalRequirements || '--'} className='mb-2' />
                            <LabelValue label='Engagement Type' value={data?.engagementType || '--'} className='mb-2' />
                            <LabelValue label='Proposal Date' value={data?.proposalDate ? formatDateAndTime(data.proposalDate) : '--'} className='mb-2' />
                            <LabelValue label='Contract Date' value={data?.contractDate ? formatDateAndTime(data.contractDate) : '--'} className='mb-2' />
                            {data?.closedLostReason ? (
                                <LabelValue label='Closed Lost Reason' value={data.closedLostReason} className='mb-2' />
                            ) : null}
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
