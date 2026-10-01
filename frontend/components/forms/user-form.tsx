import { X } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Icon } from "@/components/common/icon";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { USER_ROLE_OPTIONS, UserStatusList } from "@/constants/users";
import { useUserForm } from "@/hooks/components/forms/useUserForm";
import { CreateUserResponseType } from "@/services/users/iusers-service";

import { FormSearchableSelect } from "../common/form/input-fields/form-searchable-select";

export interface UserFormProps {
  id: number | string | undefined;
  onClose?: (data?: CreateUserResponseType) => void;
}

export const UserForm = (props: UserFormProps) => {
  const { onClose } = props;
  const { form, onSubmit, open, setOpen, isPending, isUpdating, handleClose } =
    useUserForm({ ...props, onClose });

  return (
    <Drawer open={open} onClose={() => handleClose()} direction="right">
      {!props.id && (
        <Button onClick={() => setOpen(true)} className="mr-2">
          Add
        </Button>
      )}

      <DrawerContent>
        <DrawerTitle hidden />
        <div className="bg-primary p-4 mb-4 flex justify-between">
          <Text color="primaryForeground">{props.id ? 'Create User' : 'Edit User'}</Text>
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
              <Button loading={isPending || isUpdating} fullWidth type="submit">
                Save
              </Button>
            }
          >
            <FormTextInput
              form={form}
              name="firstName"
              label="First Name"
              placeholder="Enter user name"
              required
            />
            <FormTextInput
              form={form}
              name="lastName"
              label="Last Name"
              placeholder="Enter user name"
            />
            {!props.id && (
              <FormTextInput
                form={form}
                name="email"
                label="Email"
                placeholder="Enter user email"
                required
              />
            )}
            <FormTextInput
              form={form}
              name="phoneNumber"
              label="Phone Number"
              placeholder="Enter user phone number"
            />
            <FormSearchableSelect
              options={USER_ROLE_OPTIONS}
              form={form}
              name="role"
              label="Role"
              placeholder="Select user role"
              mode="single"
              required
            />
            {props.id && (
              <FormSearchableSelect
                options={UserStatusList}
                form={form}
                name="isActive"
                label="Status"
                placeholder="Select user status"
                mode="single"
                required
              />
            )}
          </FormContainer>
        </div>
      </DrawerContent>
    </Drawer>
  );
};
