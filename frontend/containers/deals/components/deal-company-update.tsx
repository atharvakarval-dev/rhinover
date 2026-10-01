import React from 'react';

import { X } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import SearchableSelectPanel from '@/components/common/searchable-select-panel';
import { Tab } from '@/components/common/tab';
import { Text } from "@/components/common/text";
import { CompanyDealForm } from '@/components/forms/company-deal-form';
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { DEAL_COMPANY_ASSIGN_TAB_IDS, DEAL_COMPANY_ASSIGN_TABS } from '@/constants/deals';
import { useDealCompanyUpdate } from '@/hooks/containers/deals/useDealCompanyUpdate';

interface IProps {
    children: React.ReactNode;
}

const DealCompanyUpdate = ({ children }: IProps) => {
    const {
        data,
        companiesList,
        isLoading,
        selectedCompanies,
        handleUpdate,
        open,
        handleOpenChange,
        activeTab,
        setActiveTab,
        handleRemove,
        handleSearchQueryParams,
        handleCompanyCreate,
    } = useDealCompanyUpdate();

    return (
        <>
        <Drawer open={open} onClose={() => { handleOpenChange(false) }} direction="right" >
            <div onClick={() => handleOpenChange(true)}>{children}</div>
            <DrawerContent>
                <DrawerTitle hidden />
                <div className='bg-primary p-4 mb-4 flex justify-between'>
                    <Text color="primaryForeground">Assign Company</Text>
                    <Icon
                        icon={X}
                        size="sm"
                        className="cursor-pointer"
                        color="primaryForeground"
                        onClick={() => {
                            handleOpenChange(false)
                        }}
                    />
                </div>
                <Tab onTabChange={(tabId: DEAL_COMPANY_ASSIGN_TAB_IDS) => setActiveTab(tabId)} activeTab={activeTab} tabs={DEAL_COMPANY_ASSIGN_TABS} />
                {activeTab === DEAL_COMPANY_ASSIGN_TAB_IDS.create && (
                    <CompanyDealForm open onClose={handleCompanyCreate} />
                )}
                {activeTab === DEAL_COMPANY_ASSIGN_TAB_IDS.assign && (
                    <SearchableSelectPanel
                        mode="multiple"
                        placeholder='Search Companies'
                        options={companiesList}
                        selected={selectedCompanies}
                        isLoading={isLoading}
                        onSearch={(value) => handleSearchQueryParams({ query: value })}
                        onSelectionChange={handleUpdate}
                        onRemoveTag={handleRemove}
                        onLoadMore={() => handleSearchQueryParams({ loadMore: true })}
                        cardLayout={false}
                        selectedTagPlaceholder="No Company(ies) are assigned yet"
                        containerHeader={(
                            <div className='my-2'>
                                <Text weight="medium">Companies - {data?.total}</Text>
                            </div>
                        )}
                    />
                )}
            </DrawerContent>
        </Drawer>
        </>
    );
}

export default DealCompanyUpdate;
