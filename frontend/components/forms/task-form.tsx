import { subDays } from "date-fns";

import { FormAssociationSelectPopover } from "@/components/common/association-popover/form-association-select-popover";
import { FormContainer } from "@/components/common/form";
import FormSearchableSelect from "@/components/common/form/input-fields/form-searchable-select";
import FormSelectPopover from "@/components/common/form/input-fields/form-select-popover";
import FormSelectPopoverWithDate from "@/components/common/form/input-fields/form-select-popover-with-date";
import { FormTextAreaInput } from "@/components/common/form/input-fields/form-text-area-input";
import FormTextInput from "@/components/common/form/input-fields/form-text-input";
import { SearchableUsereSelect } from "@/components/common/searchable-user-select";
import { Button } from "@/components/ui/button";
import {
  ReminderOptions,
  TaskPriorityOptions,
  TaskTypeOptions,
} from "@/constants/tasks";
import { selectDateValue } from "@/constants/utils";
import {
  useTaskCreateForm,
  type TaskFormValues,
} from "@/hooks/components/forms/useTaskCreateForm";
import { generateTimeSlots } from "@/utils/date";

import { useWatch } from "react-hook-form";

export interface TaskFormProps {
  onSuccess?: () => void;
  id?: number;
}

export const TaskForm = (props: TaskFormProps) => {
  const { form, onSubmit, isPending, dueOnDateOptions, reminder } =
    useTaskCreateForm(props);

  const dueOn = useWatch({
    control: form.control,
    name: "dueOn",
  });

  return (
    <FormContainer<TaskFormValues>
      methods={form}
      onSubmit={form.handleSubmit(onSubmit)}
      footer={
        <div className="pt-3.5 border-t border-charcoal-100 mt-4 flex items-center justify-end gap-2">
          {props.onSuccess && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={props.onSuccess}
              className="h-8 text-xs px-3 border-charcoal-200 text-charcoal-700 hover:bg-charcoal-50"
            >
              Cancel
            </Button>
          )}
          <Button
            loading={isPending}
            size="sm"
            type="submit"
            className="h-8 text-xs px-4 bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium rounded-[6px] shadow-xs cursor-pointer"
          >
            Create Task
          </Button>
        </div>
      }
    >
      <div className="space-y-3.5">
        <FormTextInput
          form={form}
          name="title"
          label="Task Title"
          placeholder="e.g. Schedule product demo with VP of Eng"
          required
        />

        {/* Due Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <FormSelectPopoverWithDate
              form={form}
              name="dueOn"
              label="Activity Date"
              placeholder="Select date"
              mode="single"
              required
              minDate={subDays(new Date(), 1).toISOString()}
              options={dueOnDateOptions}
            />
          </div>
          <div>
            <FormSelectPopover
              options={generateTimeSlots(
                dueOn?.[0]?.value ? new Date(dueOn[0].value) : new Date(),
              )}
              form={form}
              name="dueOnTime"
              label="Activity Time"
              required
              placeholder="Select time"
              mode="single"
              panelClassName="max-h-60"
            />
          </div>
        </div>

        {/* Reminder Date & Time */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <FormSelectPopoverWithDate
              form={form}
              name="reminder"
              label="Send Reminder"
              placeholder="No Reminder"
              mode="single"
              maxDate={(() => {
                const value = form.getValues("dueOn")[0]?.value;
                return value ? new Date(value).toISOString() : undefined;
              })()}
              minDate={subDays(new Date(), 1).toISOString()}
              options={ReminderOptions}
            />
          </div>
          {reminder[0]?.type === selectDateValue ? (
            <div>
              <FormSelectPopover
                options={generateTimeSlots(
                  new Date(form.getValues("reminder")[0]?.value ?? new Date()),
                )}
                form={form}
                name="reminderTime"
                label="Reminder Time"
                placeholder="Select time"
                mode="single"
                panelClassName="max-h-60"
              />
            </div>
          ) : null}
        </div>

        {/* Recurrence Rule */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[11px] font-medium text-spruce-700">
              Repeat Cadence
            </label>
            <select
              className="w-full h-8.5 rounded-[6px] border border-charcoal-200 bg-white px-2.5 text-xs text-spruce-900 focus:border-spruce-600 focus:outline-none"
              {...form.register("recurrenceRule")}
            >
              <option value="">Does not repeat</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </div>
          {form.watch("recurrenceRule") && (
            <div className="space-y-1">
              <label className="text-[11px] font-medium text-spruce-700">
                Repeat Until
              </label>
              <input
                type="date"
                className="w-full h-8.5 rounded-[6px] border border-charcoal-200 bg-white px-2.5 text-xs text-spruce-900 focus:border-spruce-600 focus:outline-none"
                {...form.register("recurrenceUntil")}
              />
            </div>
          )}
        </div>

        {/* Task Type & Priority */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <FormSelectPopover
              options={TaskTypeOptions}
              form={form}
              name="type"
              label="Task Type"
              placeholder="Select type"
              mode="single"
              required
            />
          </div>
          <div>
            <FormSelectPopover
              options={TaskPriorityOptions}
              form={form}
              name="priority"
              label="Priority"
              placeholder="Select priority"
              mode="single"
              required
            />
          </div>
        </div>

        {/* Assignee */}
        <FormSearchableSelect
          form={form}
          name="assignedTo"
          label="Assign To"
          placeholder="Select task owner"
          mode="single"
          allowClear={false}
          component={SearchableUsereSelect}
          required
        />

        {/* Note / Details */}
        <FormTextAreaInput
          form={form}
          name="note"
          label="Task Description"
          placeholder="Add agenda, context, or checklist details..."
          rows={3}
          className="text-xs resize-y min-h-[75px] border-charcoal-200 focus:border-spruce-600 rounded-[6px]"
        />

        {/* Associations */}
        <div className="pt-0.5">
          <FormAssociationSelectPopover form={form} />
        </div>
      </div>
    </FormContainer>
  );
};
