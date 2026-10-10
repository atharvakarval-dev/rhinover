import React from "react";
import { X, UserPlus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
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
  const {
    form,
    onSubmit,
    open,
    setOpen,
    isPending,
    isUpdating,
    handleClose,
  } = useUserForm({ ...props, onClose });

  return (
    <Drawer open={open} onClose={() => handleClose()} direction="right">
      {!props.id && (
        <Button
          onClick={() => setOpen(true)}
          className="rounded-full px-4 h-9 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae] transition-all gap-1.5"
        >
          <UserPlus className="w-4 h-4" />
          Add Team Member
        </Button>
      )}

      <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
        <DrawerTitle hidden />
        <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-800">
          <div>
            <div className="text-[10px] font-medium tracking-wide uppercase text-verdant-300">
              Identity & Access Management
            </div>
            <div className="text-base font-normal text-cream-50 font-display">
              {props.id ? "Edit Team Member" : "Provision New User"}
            </div>
          </div>
          <button
            type="button"
            className="p-1 rounded-full text-spruce-300 hover:text-cream-50 hover:bg-spruce-800 transition-colors"
            onClick={handleClose}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 h-full overflow-y-auto space-y-4">
          <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit)}
            footer={
              <div className="pt-4 border-t border-charcoal-100 mt-6">
                <Button
                  loading={isPending || isUpdating}
                  fullWidth
                  type="submit"
                  className="rounded-full bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
                >
                  {props.id ? "Update Permissions" : "Provision Seat"}
                </Button>
              </div>
            }
          >
            <div className="grid grid-cols-2 gap-2">
              <FormTextInput
                form={form}
                name="firstName"
                label="First Name"
                placeholder="Marcus"
                required
              />
              <FormTextInput
                form={form}
                name="lastName"
                label="Last Name"
                placeholder="Aurelius"
              />
            </div>
            {!props.id && (
              <FormTextInput
                form={form}
                name="email"
                label="Corporate Email"
                placeholder="marcus@rhinover.io"
                required
              />
            )}
            <FormTextInput
              form={form}
              name="phoneNumber"
              label="Contact Phone"
              placeholder="+1 555 019 2831"
            />
            <FormSearchableSelect
              options={USER_ROLE_OPTIONS}
              form={form}
              name="role"
              label="Security Role (RBAC)"
              placeholder="Select organizational role"
              mode="single"
              required
            />
            {props.id && (
              <FormSearchableSelect
                options={UserStatusList}
                form={form}
                name="isActive"
                label="Account State"
                placeholder="Select membership status"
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
