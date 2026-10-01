'use client';

import React, { useMemo, useState } from 'react';

import { Popover } from '@/components/common/popover';
import SearchableSelectPanel, {
    SelectPanenlOption,
} from '@/components/common/searchable-select-panel';
import { BUYING_ROLE_LIST } from '@/constants/crm';
import { useDealContactRoleUpdateApi } from '@/hooks/http-api/deals/useDealContactRoleUpdateApi';

interface IProps {
    dealId: string | number;
    contactId: number;
    currentRole?: string | null;
    children: React.ReactNode;
}

const roleOptions = [{ label: 'No role', value: '' }, ...BUYING_ROLE_LIST.map((role) => ({ label: role.label, value: role.value }))];

/** Buying-role picker for a contact linked to a deal (Champion, Economic Buyer, ...). */
const DealContactRoleUpdate = ({ dealId, contactId, currentRole, children }: IProps) => {
    const [open, setOpen] = useState(false);
    const { mutate: updateRole, isPending } = useDealContactRoleUpdateApi(() => setOpen(false));

    const selected = useMemo(() => {
        return currentRole ? [{ value: currentRole, label: currentRole }] : [];
    }, [currentRole]);

    const handleSelect = (values: SelectPanenlOption[]) => {
        const role = values[0];
        updateRole({
            dealId: Number(dealId),
            contactId,
            buyingRole: typeof role?.value === 'string' ? role.value : '',
        });
    };

    return (
        <Popover
            open={open}
            onOpenChange={(next) => !isPending && setOpen(next)}
            trigger={<div onClick={() => setOpen(true)}>{children}</div>}
        >
            <SearchableSelectPanel options={roleOptions} selected={selected} onSelectionChange={handleSelect} />
        </Popover>
    );
};

export default DealContactRoleUpdate;
