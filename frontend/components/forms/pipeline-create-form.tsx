import { Trash, X, PlusCircle, GripVertical } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Icon } from "@/components/common/icon";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { usePipelineCreateForm } from "@/hooks/components/forms/usePipelineCreateForm";

interface IProps {
  hideTrigger?: boolean;
}

export const PipelineCreateForm = (props: IProps) => {
  const {
    form,
    onSubmit,
    open,
    setOpen,
    isPending,
    fields,
    append,
    remove,
    stagesList,
    handleClose,
  } = usePipelineCreateForm();

  return (
    <Drawer open={open} onClose={handleClose} direction="right">
      {!props.hideTrigger && (
        <Button onClick={() => setOpen(true)} className="mr-2">
          Add
        </Button>
      )}

      <DrawerContent>
        <DrawerTitle hidden />
        <div className="bg-primary p-4 mb-4 flex justify-between">
          <Text color="primaryForeground">Create Pipeline</Text>
          <Icon
            icon={X}
            size="sm"
            className="cursor-pointer"
            color="primaryForeground"
            onClick={handleClose}
          />
        </div>
        <div className="p-4 h-full overflow-auto">
          <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit)}
            footer={
              <Button loading={isPending} fullWidth type="submit">
                Create
              </Button>
            }
          >
            <FormTextInput
              form={form}
              name="name"
              label="Name"
              placeholder="Enter pipeline name"
              required
            />

            {/* === DRAGGABLE STAGES === */}
            <div ref={stagesList}>
              {fields.map((field, index) => {
                return (
                  <div
                    key={field.id}
                    className="flex items-center rounded bg-background hover:bg-primary/10 px-2 py-2 cursor-grab active:cursor-grabbing"
                  >
                    <Icon icon={GripVertical} className="mr-2" />
                    <div className="flex flex-1">
                      <div className="flex-1 mr-2">
                        <FormTextInput
                          form={form}
                          {...form.register(`stages.${index}.value`)}
                          label="Stage Name"
                          placeholder="Enter stage name"
                          required
                        />
                      </div>
                      <div className="w-24">
                        <FormTextInput
                          form={form}
                          {...form.register(`stages.${index}.probability`)}
                          type="number"
                          label="Probablity"
                          placeholder="Min 0"
                          required
                        />
                      </div>
                    </div>
                    {fields.length > 1 && (
                      <Icon
                        icon={Trash}
                        onClick={() => remove(index)}
                        className="ml-4 cursor-pointer"
                      />
                    )}
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <Icon
                icon={PlusCircle}
                onClick={() => append({ value: "", probability: "0" })}
                className="cursor-pointer"
              />
            </div>
          </FormContainer>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
