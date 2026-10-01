import React from 'react';

import { X } from 'lucide-react';

import { Icon } from '@/components/common/icon';
import SearchableSelectPanel from '@/components/common/searchable-select-panel';
import { Tab } from '@/components/common/tab';
import { Text } from "@/components/common/text";
import { ContactDealForm } from '@/components/forms/contact-deal-form';
import { Drawer, DrawerContent, DrawerTitle } from '@/components/ui/drawer';
import { DEAL_CONTACT_ASSIGN_TAB_IDS, DEAL_CONTACT_ASSIGN_TABS } from '@/constants/deals';
import { useDealContactUpdate } from '@/hooks/containers/deals/useDealContactUpdate';

interface IProps {
    children: React.ReactNode;
}

const DealContactUpdate = ({ children }: IProps) => {
    const {
        data,
        contactsList,
        isLoading,
        selectedContacts,
        handleUpdate,
        open,
        handleOpenChange,
        activeTab,
        setActiveTab,
        handleRemove,
        handleSearchQueryParams,
        handleContactCreate,
    } = useDealContactUpdate();

    return (
        <>
        <Drawer open={open} onClose={() => { handleOpenChange(false) }} direction="right" >
            <div onClick={() => handleOpenChange(true)}>{children}</div>
            <DrawerContent>
                <DrawerTitle hidden />
                <div className='bg-primary p-4 mb-4 flex justify-between'>
                    <Text color="primaryForeground">Assign Contact</Text>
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
                <Tab onTabChange={(tabId: DEAL_CONTACT_ASSIGN_TAB_IDS) => setActiveTab(tabId)} activeTab={activeTab} tabs={DEAL_CONTACT_ASSIGN_TABS} />
                {activeTab === DEAL_CONTACT_ASSIGN_TAB_IDS.create && (
                    <ContactDealForm open onClose={handleContactCreate} />
                )}
                {activeTab === DEAL_CONTACT_ASSIGN_TAB_IDS.assign && (
                    <SearchableSelectPanel
                        mode="multiple"
                        placeholder='Search Contacts'
                        options={contactsList}
                        selected={selectedContacts}
                        isLoading={isLoading}
                        onSearch={(value) => handleSearchQueryParams({ query: value })}
                        onSelectionChange={handleUpdate}
                        onRemoveTag={handleRemove}
                        onLoadMore={() => handleSearchQueryParams({ loadMore: true })}
                        cardLayout={false}
                        selectedTagPlaceholder="No Contact(s) are assigned yet"
                        containerHeader={(
                            <div className='my-2'>
                                <Text weight="medium">Contacts - {data?.total}</Text>
                            </div>
                        )}
                    />
                )}
            </DrawerContent>
        </Drawer>
        </>
    );
}

export default DealContactUpdate;
