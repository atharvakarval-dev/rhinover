'use client';

import React from 'react';

import { useParams } from 'next/navigation';

import { LabelValue } from '@/components/common/label-value';
import { CustomPropertyEditor } from '@/components/common/custom-property-editor';
import SearchableSelectPanel, {
  SelectPanenlOption,
} from '@/components/common/searchable-select-panel';
import { Text } from '@/components/common/text';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { ACCOUNT_STATUS_LIST, ACCOUNT_TIER_LIST, TARGET_SEGMENT_LIST } from '@/constants/crm';
import { useCompanyDetail } from '@/hooks/containers/companies/useCompanyDetail';
import { useCompanyUpdateApi } from '@/hooks/http-api/companies/useCompanyUpdateApi';
import { formatDateAndTime } from '@/utils/date';

const CompanyDetail = () => {
    const params: any = useParams();
    const { data, isLoading } = useCompanyDetail();
    const { mutate: updateCompany, isPending } = useCompanyUpdateApi();

    const handleOwnerChange = (values: SelectPanenlOption[]) => {
        const owner = values[0];
        if (owner && (typeof owner.value === 'string' || typeof owner.value === 'number')) {
            updateCompany({ id: Number(params.id), ownerId: Number(owner.value) });
        }
    };

    if (isLoading) {
        return <Spinner variant="center" />;
    }

    if (!data) {
        return <div className="p-4">Company not found</div>;
    }

    const ownerOptions = data.owner ? [{ label: `${data.owner.firstName} ${data.owner.lastName || ''}`, value: String(data.owner.id) }] : [];
    const selectedOwner = data.owner ? [{ label: `${data.owner.firstName} ${data.owner.lastName || ''}`, value: String(data.owner.id) }] : [];

    const statusOptions = ACCOUNT_STATUS_LIST.map(s => ({ label: s.label, value: s.value }));
    const selectedStatus = data.accountStatus ? [{ label: data.accountStatus, value: data.accountStatus }] : [];

    const tierOptions = ACCOUNT_TIER_LIST.map(t => ({ label: t.label, value: t.value }));
    const selectedTier = data.accountTier ? [{ label: data.accountTier, value: data.accountTier }] : [];

    const segmentOptions = TARGET_SEGMENT_LIST.map(s => ({ label: s.label, value: s.value }));
    const selectedSegment = data.targetSegment ? [{ label: data.targetSegment, value: data.targetSegment }] : [];

    return (
        <div className="w-full h-full p-4">
            <Card className='mb-4'>
                <div className='flex justify-between items-center mb-4'>
                    <Text weight="medium" size="lg">{data.name}</Text>
                    <span className={`text-xs px-2 py-1 rounded-md ${data.accountStatus === 'Customer' ? 'bg-emerald-100 text-emerald-700' : data.accountStatus === 'Nurture' ? 'bg-purple-100 text-purple-700' : 'bg-muted text-muted-foreground'}`}>
                        {data.accountStatus || 'No status'}
                    </span>
                </div>
                <hr className="my-4" />
                <div className='flex'>
                    <div className='flex-1 mr-4'>
                        <div className='flex justify-between items-center mb-2'>
                            <Text weight="medium">Basic Information</Text>
                        </div>
                        <hr className="my-2" />
                        <LabelValue label='Domain' value={data.domain || '--'} className='mb-2' />
                        <LabelValue label='Industry' value={data.industry || '--'} className='mb-2' />
                        <LabelValue label='City' value={data.city || '--'} className='mb-2' />
                        <LabelValue label='State' value={data.state || '--'} className='mb-2' />
                        <LabelValue label='Country' value={data.country || '--'} className='mb-2' />
                    </div>
                    <div className='flex-1'>
                        <div className='flex justify-between items-center mb-2'>
                            <Text weight="medium">Account Strategy</Text>
                        </div>
                        <hr className="my-2" />
                        <div className='mb-2'>
                            <Text size="sm" color="muted">Account Status</Text>
                            <div className='mt-1'>
                                <SearchableSelectPanel
                                    options={statusOptions}
                                    selected={selectedStatus}
                                    onSelectionChange={(vals) => {
                                        const v = vals[0];
                                        if (typeof v?.value === 'string') {
                                            updateCompany({ id: Number(params.id), accountStatus: v.value });
                                        }
                                    }}
                                    cardLayout={false}
                                />
                            </div>
                        </div>
                        <div className='mb-2'>
                            <Text size="sm" color="muted">Account Tier</Text>
                            <div className='mt-1'>
                                <SearchableSelectPanel
                                    options={tierOptions}
                                    selected={selectedTier}
                                    onSelectionChange={(vals) => {
                                        const v = vals[0];
                                        if (typeof v?.value === 'string') {
                                            updateCompany({ id: Number(params.id), accountTier: v.value });
                                        }
                                    }}
                                    cardLayout={false}
                                />
                            </div>
                        </div>
                        <div className='mb-2'>
                            <Text size="sm" color="muted">Target Segment</Text>
                            <div className='mt-1'>
                                <SearchableSelectPanel
                                    options={segmentOptions}
                                    selected={selectedSegment}
                                    onSelectionChange={(vals) => {
                                        const v = vals[0];
                                        if (typeof v?.value === 'string') {
                                            updateCompany({ id: Number(params.id), targetSegment: v.value });
                                        }
                                    }}
                                    cardLayout={false}
                                />
                            </div>
                        </div>
                        <LabelValue label='Employee Size' value={data.employeeSize || '--'} className='mb-2' />
                        <LabelValue label='Primary Use Case' value={data.primaryUseCase || '--'} className='mb-2' />
                        <LabelValue label='Primary Pain' value={data.primaryPain || '--'} className='mb-2' />
                        <LabelValue label='Strategic Logo' value={data.strategicLogo ? 'Yes' : 'No'} className='mb-2' />
                    </div>
                </div>
                <hr className="my-4" />
                <div className='flex justify-between items-center mb-2'>
                    <Text weight="medium">Owner</Text>
                </div>
                <hr className="my-2" />
                <div className='mb-2'>
                    <Text size="sm" color="muted">Company Owner</Text>
                    <div className='mt-1'>
                        <SearchableSelectPanel
                            options={ownerOptions}
                            selected={selectedOwner}
                            onSelectionChange={handleOwnerChange}
                            cardLayout={false}
                        />
                    </div>
                </div>
                <LabelValue label='Created On' value={data.createdAt ? formatDateAndTime(data.createdAt) : '--'} className='mb-2' />
            </Card>
            <CustomPropertyEditor objectType="company" recordId={Number(params.id)} />
        </div>
    );
};

export default CompanyDetail;
