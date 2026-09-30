'use client';

import React from "react";
import { GripVertical, Trash, PlusCircle, Pencil, X } from "lucide-react";

import { Card } from '@/components/ui/card';
import { Text } from '@/components/common/text';
import { Icon } from '@/components/common/icon';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { usePipelineDetail } from "@/hooks/containers/pipelines/usePipelineDetail";
import { Spinner } from "@/components/ui/spinner";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

const PipelineDetail = () => {
    const {
        isLoading,
        pipelineDetail,
        stages,
        stagesList,
        pipelineName,
        pipelineEdit,
        setPipelineEdit,
        setPipelineName,
        handleStageNameChange,
        handleStageProbabilityChange,
        handleAddStage,
        handleRemoveStage,
        handleSaveStages,
        handleCancelChanges,
        hasChanges,
        isPending
    } = usePipelineDetail();

    if(isLoading) {
        return <Spinner variant="center" />;
    }

    return (
        <div className="w-full h-full">
            <Card className='mb-4'>
                <div className='flex'>
                    <div className='flex-1'>
                        <div className="flex justify-between items-center">
                            <div className="flex items-center">
                                <Text weight="semibold">Pipeline:</Text>
                                {!pipelineEdit && <Text className="ml-2">{pipelineDetail?.name}</Text>}
                                {pipelineEdit && (
                                    <div className="ml-2">
                                        <Input
                                            value={pipelineName}
                                            onChange={(e) => setPipelineName(e.target.value)}
                                        />
                                    </div>
                                )}
                            </div>
                            {pipelineEdit ? (
                                <Icon icon={X}  className="ml-2 cursor-pointer" onClick={() => setPipelineEdit(false)} />
                            ) : (
                                <Icon icon={Pencil}  className="ml-2 cursor-pointer" onClick={() => setPipelineEdit(true)} />
                            ) }
                        </div>
                    </div>
                </div>
            </Card>
            <div className='flex'>
                <div className="flex flex-col flex-3">
                    <Card>
                        <Text weight="medium" className="mb-2">Stages</Text>
                        <Text variant="caption" color="muted" className="mb-4">
                            Drag stages to reorder them
                        </Text>
                        <div className="rounded-md border">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead className="w-12"></TableHead>
                                        <TableHead>
                                            <Text weight="medium">Stage Name</Text>
                                        </TableHead>
                                        <TableHead>
                                            <Text weight="medium">Probablity</Text>
                                        </TableHead>
                                        <TableHead>
                                            <Text weight="medium">Used In</Text>
                                        </TableHead>
                                        <TableHead className="w-12"></TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody ref={stagesList}>
                                    {stages.map((stage, index) => (
                                        <TableRow
                                            key={`${stage.id}-${index}`}
                                        >
                                            <TableCell className="text-center">
                                                {pipelineEdit && (
                                                    <div className="drag-handle cursor-grab active:cursor-grabbing inline-flex p-1 rounded hover:bg-primary/20 transition-colors">
                                                        <Icon icon={GripVertical} className="text-muted-foreground" size="sm" />
                                                    </div>
                                                )}
                                            </TableCell>
                                            <TableCell>
                                                {pipelineEdit ? (
                                                    <Input
                                                        value={stage.name}
                                                        onChange={(e) => handleStageNameChange(index, e.target.value)}
                                                        className="h-8"
                                                    />
                                                ) : (<Text>{stage.name}</Text>)}
                                            </TableCell>
                                            <TableCell>
                                                {pipelineEdit ? (
                                                    <Input
                                                        value={stage.probability || ''}
                                                        onChange={(e) => handleStageProbabilityChange(index, e.target.value)}
                                                        className="h-8 w-20"
                                                        placeholder="0%"
                                                        type="number"
                                                        min={0}
                                                        max={100}
                                                    />
                                                ) : <Text>{stage.probability}</Text>}
                                            </TableCell>
                                            <TableCell>
                                                35
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {pipelineEdit && stages.length > 2 ? (
                                                    <Icon
                                                        icon={Trash}
                                                        onClick={() => handleRemoveStage(index)}
                                                        className="cursor-pointer text-muted-foreground hover:text-destructive transition-colors"
                                                        size="sm"
                                                    />
                                                ) : null}
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        </div>
                    </Card>
                    {pipelineEdit && (
                        <div className="flex justify-end mt-4 mb-20">
                            <Button
                                variant="outline"
                                size="sm"
                                onClick={handleAddStage}
                                className="flex items-center"
                            >
                                <Icon icon={PlusCircle} size="sm" className="mr-2" />
                                Add Stage
                            </Button>
                        </div>
                    )}
                </div>
            </div>

            {/* Bottom Bar for Save/Cancel with sliding effect */}
            <div
                className={`fixed bottom-0 left-0 right-0 bg-background border-t shadow-lg z-50 p-4 transition-transform duration-300 ease-in-out ${
                    hasChanges ? 'translate-y-0' : 'translate-y-full'
                }`}
            >
                <div className="flex flex-row gap-2 justify-end max-w-7xl mx-auto">
                    <Button
                        variant="outline"
                        onClick={handleCancelChanges}
                    >
                        Cancel
                    </Button>
                    <Button
                        loading={isPending}
                        onClick={() => {
                            handleSaveStages();
                            // TODO: Add API call here to save stages
                        }}
                    >
                        Save Changes
                    </Button>
                </div>
            </div>
        </div>
    );
}

export default PipelineDetail;
