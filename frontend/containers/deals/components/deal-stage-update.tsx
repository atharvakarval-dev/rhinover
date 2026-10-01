'use client';

import React from 'react';

import { Popover } from '@/components/common/popover';
import SearchableSelectPanel from '@/components/common/searchable-select-panel';
import { useDealStageUpdate } from '@/hooks/containers/deals/useDealStageUpdate';

import DealStageCloseDialog from './deal-stage-close-dialog';

interface IProps {
    children: React.ReactNode;
}

const DealStageUpdate = ({ children }: IProps) => {
    const {
        id,
        handleStageSelect,
        handleCloseDialogClose,
        closeMode,
        pendingStageId,
        dealDetail,
        stages,
        selectedStage,
        open,
        setOpen,
    } = useDealStageUpdate();

    return (
        <>
            <Popover
                open={open}
                onOpenChange={setOpen}
                trigger={<div onClick={() => setOpen(true)}>{children}</div> }
            >
                <SearchableSelectPanel
                    options={stages}
                    selected={selectedStage}
                    onSelectionChange={handleStageSelect}
                />
            </Popover>
            <DealStageCloseDialog
                mode={closeMode}
                dealId={id as string}
                stageId={pendingStageId}
                defaultAmount={dealDetail?.amount}
                defaultCurrency={dealDetail?.currency}
                onClose={handleCloseDialogClose}
            />
        </>
    );
}

export default DealStageUpdate;
