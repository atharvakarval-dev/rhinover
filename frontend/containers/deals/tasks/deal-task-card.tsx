import React from "react";

import { isBefore } from "date-fns";
import {
  ChevronRight,
  CircleCheck,
  TrashIcon,
  MoreHorizontal,
} from "lucide-react";

import { AssociationPopover } from "@/components/common/association-popover/association-popover";
import { Icon } from "@/components/common/icon";
import SelectPopover from "@/components/common/input-fields/select-popover";
import SelectPopoverWithDate from "@/components/common/input-fields/select-popover-with-date";
import SelectUserPopover from "@/components/common/input-fields/select-user-popover";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ReminderOptions,
  TaskPriorityOptions,
  TaskStatus,
  TaskTypeOptions,
} from "@/constants/tasks";
import { DATE_TIME_FORMAT, selectDateValue } from "@/constants/utils";
import { useDealTaskCard } from "@/hooks/containers/deals/useDealTaskCard";
import { cn } from "@/lib/utils";
import { DealTask } from "@/services/deals/ideals-service";
import {
  formatDateAndTime,
  generateDateOptions,
  generateTimeSlots,
} from "@/utils/date";

export interface DealTaskCardProps {
  task: DealTask;
  onRemove: (id: number) => void;
}

export const DealTaskCard = (props: DealTaskCardProps) => {
  const {
    taskDetail,
    open,
    handleTaskOpen,
    editableFields,
    handleFieldEdit,
    handleTextInputValues,
    textInputValues,
    handleFieldValueChange,
    taskAssociations,
    handleAssociationChange,
  } = useDealTaskCard(props);

  return (
    <Card className="mb-2">
      <div className="flex">
        <Icon
          onClick={handleTaskOpen}
          icon={ChevronRight}
          className={cn(
            "cursor-pointer transition-transform duration-300 ease-in-out",
            open ? "rotate-90" : "rotate-0",
          )}
        />
        <div className="flex-1 ml-2">
          <div className="flex items-center">
            <div className="flex-1 flex">
              <div
                className="flex mr-1 cursor-pointer"
                onClick={handleTaskOpen}
              >
                <Text weight="medium" className="mr-1">
                  Task
                </Text>
                <Text>assigned to </Text>
              </div>
              <SelectUserPopover
                selected={taskDetail.assignedTo}
                onSelectionChange={(value) => {
                  handleFieldValueChange("assignedTo", value);
                }}
                trigger={
                  <Text className="hover:text-primary/90">
                    {taskDetail.assignedTo[0]?.label}
                  </Text>
                }
              />
            </div>
            <div className="flex items-center">
              <Text variant="caption" weight="light">
                {isBefore(taskDetail.dueOn[0].value, new Date())
                  ? "Overdue: "
                  : "Due: "}
                {formatDateAndTime(
                  taskDetail.dueOn[0].value,
                  DATE_TIME_FORMAT.date,
                )}
                &nbsp;at&nbsp;
                {formatDateAndTime(
                  taskDetail.dueOn[0].value,
                  DATE_TIME_FORMAT.time12hGMT,
                )}
              </Text>
            </div>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Icon icon={MoreHorizontal} className="ml-2 cursor-pointer" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => props.onRemove(taskDetail.id)}>
                  <Icon icon={TrashIcon} color="danger" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="mt-2">
            <div className="flex">
              <div className="mt-1 mr-2 cursor-pointer">
                {taskDetail.status === TaskStatus.COMPLETED ? (
                  <Icon
                    icon={CircleCheck}
                    color="primary"
                    onClick={() => {
                      handleFieldValueChange("status", TaskStatus.PENDING);
                    }}
                    size="md"
                  />
                ) : (
                  <Icon
                    icon={CircleCheck}
                    color={
                      isBefore(taskDetail.dueOn[0].value, new Date())
                        ? "danger"
                        : "default"
                    }
                    onClick={() => {
                      handleFieldValueChange("status", TaskStatus.COMPLETED);
                    }}
                    size="md"
                  />
                )}
              </div>
              {editableFields.includes("title") ? (
                <div>
                  <Input
                    value={textInputValues.title}
                    onChange={(e) =>
                      handleTextInputValues("title", e.target.value)
                    }
                    placeholder="Enter your task title"
                    className="mb-2"
                  />
                  <Button
                    size="sm"
                    className="mr-2"
                    onClick={() =>
                      handleFieldValueChange("title", textInputValues.title)
                    }
                  >
                    Save
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleFieldEdit("title")}
                  >
                    Cancel
                  </Button>
                </div>
              ) : (
                <div
                  onClick={() => handleFieldEdit("title")}
                  className={cn("py-1 cursor-pointer")}
                >
                  <Text weight="light">{taskDetail.title}</Text>
                </div>
              )}
            </div>
            {open && (
              <div className="mt-1 pt-1 animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex border-t-1 border-b-1 py-2 gap-10">
                  <SelectPopoverWithDate
                    value={taskDetail.dueOn}
                    onChange={(value) => {
                      handleFieldValueChange("dueOn", value);
                    }}
                    placeholder="Select due date"
                    label="Due Date"
                    canClear={false}
                    options={[
                      ...generateDateOptions(),
                      { label: "Custom", value: selectDateValue },
                    ]}
                    className="mr-4"
                  />
                  <SelectPopover
                    label="Time"
                    value={taskDetail.dueOnTime}
                    options={generateTimeSlots(taskDetail.dueOn[0].value)}
                    onChange={(value) => {
                      handleFieldValueChange("dueOnTime", value);
                    }}
                    placeholder="Select time"
                    className="mr-4"
                    panelClassName="max-h-60"
                  />

                  <SelectPopoverWithDate
                    value={taskDetail.reminderDate || []}
                    onChange={(value) => {
                      handleFieldValueChange("reminderDate", value);
                    }}
                    placeholder="No Reminder"
                    label="Reminder"
                    canClear={false}
                    options={ReminderOptions}
                    className="mr-4"
                  />
                  {taskDetail.reminderDate &&
                    taskDetail.reminderDate[0]?.type === selectDateValue && (
                      <SelectPopover
                        label="Time"
                        value={taskDetail.reminderTime || []}
                        options={generateTimeSlots(
                          new Date(taskDetail.reminderDate[0].value),
                        )}
                        onChange={(value) => {
                          handleFieldValueChange("reminderTime", value);
                        }}
                        placeholder="Select time"
                        className="mr-4"
                        panelClassName="max-h-60"
                      />
                    )}
                  <SelectPopover
                    label="Task Type"
                    value={taskDetail.type}
                    options={TaskTypeOptions}
                    onChange={(value) => {
                      handleFieldValueChange("type", value);
                    }}
                    placeholder="Select type"
                    panelClassName="max-h-60"
                    className="mr-4"
                  />
                  <SelectPopover
                    label="Task Priority"
                    value={taskDetail.priority}
                    options={TaskPriorityOptions}
                    onChange={(value) => {
                      handleFieldValueChange("priority", value);
                    }}
                    placeholder="Select priority"
                    className="mr-4"
                    panelClassName="max-h-60"
                  />
                </div>
                <div className="mt-2 flex justify-between">
                  <div className="flex-1 mr-2">
                    {editableFields.includes("note") ? (
                      <div>
                        <Textarea
                          className="mb-2 h-20"
                          value={textInputValues.note || ""}
                          onChange={(e) =>
                            handleTextInputValues("note", e.target.value)
                          }
                          placeholder="Enter your task note"
                        />
                        <Button
                          size="sm"
                          className="mr-2"
                          onClick={() =>
                            handleFieldValueChange("note", textInputValues.note)
                          }
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleFieldEdit("note")}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <div
                        onClick={() => handleFieldEdit("note")}
                        className={cn("py-1 cursor-pointer")}
                      >
                        <Text
                          weight="light"
                          color={taskDetail.note ? "default" : "muted"}
                        >
                          {taskDetail.note || "Add Note"}
                        </Text>
                      </div>
                    )}
                  </div>
                  <AssociationPopover
                    onChange={handleAssociationChange}
                    selected={taskAssociations}
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
