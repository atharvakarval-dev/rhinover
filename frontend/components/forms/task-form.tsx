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

export interface TaskFormProps {
  onSuccess?: () => void;
  id?: number;
}

export const TaskForm = (props: TaskFormProps) => {
  const { form, onSubmit, isPending, dueOnDateOptions, reminder } =
    useTaskCreateForm(props);
  // console.log("===1111===", form.formState.errors);
  return (
    <FormContainer<TaskFormValues>
      methods={form}
      onSubmit={form.handleSubmit(onSubmit)}
      footer={
        <div className="px-3">
          <Button loading={isPending} fullWidth type="submit">
            Save
          </Button>
        </div>
      }
    >
      <div className="px-3">
        <FormTextInput
          form={form}
          name="title"
          label="Task"
          placeholder="Enter your task"
          required
        />
        <div className="flex">
          <div className="flex-1">
            <FormSelectPopoverWithDate
              form={form}
              name="dueOn"
              label="Activity Date"
              placeholder="Select activity date"
              mode="single"
              className="mr-4"
              required
              minDate={subDays(new Date(), 1).toISOString()}
              options={dueOnDateOptions}
            />
          </div>
          <div className="flex-1">
            <FormSelectPopover
              options={generateTimeSlots(
                new Date(form.getValues("dueOn")[0]?.value ?? new Date()),
              )}
              form={form}
              name="dueOnTime"
              label="Time"
              placeholder="Select time"
              mode="single"
              panelClassName="max-h-60"
            />
          </div>
        </div>
        <div className="flex">
          <div className="flex-1">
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
            <div className="flex-1">
              <FormSelectPopover
                options={generateTimeSlots(
                  new Date(form.getValues("reminder")[0]?.value ?? new Date()),
                )}
                form={form}
                name="reminderTime"
                label="Time"
                placeholder="Select time"
                mode="single"
                panelClassName="max-h-60"
              />
            </div>
          ) : null}
        </div>
        <div className="mb-3 grid gap-2 sm:grid-cols-2">
          <label className="grid gap-1 text-sm">
            Repeat task
            <select
              className="rounded border bg-background px-3 py-2"
              {...form.register("recurrenceRule")}
            >
              <option value="">Does not repeat</option>
              <option value="Daily">Daily</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
            </select>
          </label>
          {form.watch("recurrenceRule") && (
            <label className="grid gap-1 text-sm">
              Repeat until
              <input
                type="date"
                className="rounded border bg-background px-3 py-2"
                {...form.register("recurrenceUntil")}
              />
            </label>
          )}
        </div>
        <div className="flex">
          <div className="flex-1">
            <FormSelectPopover
              options={TaskTypeOptions}
              form={form}
              name="type"
              label="Task Type"
              placeholder="Select type"
              mode="single"
              className="mr-4"
              required
            />
          </div>
          <div className="flex-1">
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
        <FormTextAreaInput
          form={form}
          name="note"
          label="Note"
          placeholder="Enter your note"
          rows={5}
          className="h-20"
        />
        <FormAssociationSelectPopover form={form} />
      </div>
    </FormContainer>
  );
};
