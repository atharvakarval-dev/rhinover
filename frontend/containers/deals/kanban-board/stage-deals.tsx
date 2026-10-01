'use client';

import React, { FC } from 'react';

import { Draggable, Droppable } from '@hello-pangea/dnd';
import { Plus } from 'lucide-react';
import Link from "next/link";

import { Icon } from '@/components/common/icon';
import { SelectOption } from '@/components/common/searchable-select';
import { Text } from '@/components/common/text';
import { DealCreateForm } from '@/components/forms/deal-create-form';
import { ROUTES } from '@/constants/routes';
import { useStageDeals } from '@/hooks/containers/deals/useStageDeals';
import { DealType, StageDealsResponseType } from '@/services/deals/ideals-service';
import { formatAmount } from '@/utils/currency';
import { formatDateAndTime } from '@/utils/date';

import { DealPriorityTag } from '../components/deal-priority/priority-tag';

export interface StageDealsProps {
  stage: {
    id: number;
    name: string;
    deals: DealType[];
  };
  pipeline: SelectOption;
  setKanbanStageDeals: (stageId: number, data: StageDealsResponseType) => void;
}

const StageDeals: FC<StageDealsProps> = (props) => {
    const { handleLoadMore, filters } = useStageDeals(props);

    return (
        <div className="h-full min-w-75 bg-foreground/5 px-2 overflow-hidden rounded">
            <div className="flex items-center justify-between bg-primary/10 p-2 my-2 rounded">
                <div className="w-full">
                    <Text variant="body" className="truncate">
                        {props.stage.name}
                    </Text>
                </div>
                <DealCreateForm
                    defaultPipeline={[{ label: props.pipeline.label, value: props.pipeline.value, stages: props.pipeline.stages }]}
                    defaultStage={[{ value: props.stage.id, label: props.stage.name }]}
                    triggerClassName="p-0 h-0"
                >
                    <Icon icon={Plus} size="sm" className="cursor-pointer" />
                </DealCreateForm>
            </div>
            <div className="h-full">
                <Droppable ignoreContainerClipping droppableId={`${props.stage.id}`} direction="vertical">
                    {(provided, snapshot) => (
                        <div
                            ref={provided.innerRef}
                            {...provided.droppableProps}
                            className={`h-full pb-20 transition-colors duration-200 overflow-auto`}
                        >
                            {props.stage?.deals?.map((deal, index) => (
                                <Draggable key={deal.id} draggableId={String(deal.id)} index={index}>
                                    {(prvd, snapshot) => (
                                        <div
                                            ref={prvd.innerRef}
                                            {...prvd.draggableProps}
                                            {...prvd.dragHandleProps}
                                            className='bg-background p-2 mb-2 rounded'
                                        >
                                            <Link href={`${ROUTES.DEALS.url}/${deal.id}`}>
                                                <Text  color="primary">
                                                    {deal.name}
                                                </Text>
                                            </Link>
                                            <div className='flex flex-1 mt-2'>
                                                <div>
                                                    <Text variant="caption" weight="semibold" >Amount:</Text>
                                                </div>
                                                <div className='flex flex-1 ml-2'>
                                                    <Text variant="caption">
                                                        {deal.amount ? formatAmount(deal.amount, deal.currency) : '--'}
                                                    </Text>
                                                </div>
                                            </div>
                                            <div className='flex flex-1 mt-2 items-center'>
                                                <div>
                                                    <Text variant="caption" weight="semibold" >Close Date:</Text>
                                                </div>
                                                <div className='flex flex-1 ml-2 items-center justify-between'>
                                                    <Text variant="caption">
                                                        {formatDateAndTime(deal.closeDate)}
                                                    </Text>
                                                    <DealPriorityTag priority={deal.priority} />
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </Draggable>
                            ))}
                            {/* {filters.take < data?.total ? (
                                <div className='flex justify-center mt-4 cursor-pointer' onClick={handleLoadMore}>
                                    <Text color="primary">Load More</Text>
                                </div>
                            ) : null} */}
                            {provided.placeholder}
                            {snapshot.isDraggingOver && (
                                <div className="flex h-full items-center justify-center ">
                                    <Text color="muted">Add in this stage</Text>
                                </div>
                            )}
                        </div>
                )}
                </Droppable>
            </div>
        </div>
    );
};

export default React.memo(StageDeals);
