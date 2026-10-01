import React from 'react';

import { Popover } from '@/components/common/popover';
import SearchableSelectPanel from '@/components/common/searchable-select-panel';
import { useDealOwnerUpdate } from '@/hooks/containers/deals/useDealOwnerUpdate';

interface IProps {
    children: React.ReactNode;
}

const DealOwnerUpdate = ({ children }: IProps) => {
    const { setSearchQuery, usersList, isSearching, selectedOwner, handleUpdate, open, setOpen  } = useDealOwnerUpdate();

    return (
        <Popover
            open={open}
            onOpenChange={setOpen}
            trigger={<div onClick={() => setOpen(true)}>{children}</div> }
        >
            <SearchableSelectPanel
                options={usersList}
                selected={selectedOwner}
                isLoading={isSearching}
                onSearch={(value) => setSearchQuery(value)}
                onSelectionChange={handleUpdate}
            />
        </Popover>
    );
}

export default DealOwnerUpdate;
