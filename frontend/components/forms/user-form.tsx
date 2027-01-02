import React from "react";
import { X, UserPlus } from "lucide-react";

import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { Drawer, DrawerContent, DrawerTitle } from "@/components/ui/drawer";
import { useRoleAccess, useWorkspaceRoles } from "@/hooks/http-api/roles/useWorkspaceRoles";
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
  const access = useRoleAccess();
  const roles = useWorkspaceRoles(access.data?.canManageRoles === true);
  const roleOptions = roles.data?.map(r=>({label:r.name,value:r.value})) ?? USER_ROLE_OPTIONS;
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
          className="h-8.5 px-3.5 text-xs font-medium bg-spruce-900 hover:bg-spruce-800 text-pure-white rounded-[4px] shadow-xs flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <UserPlus className="size-3.5" />
          Add Team Member
        </Button>
      )}

      <DrawerContent className="bg-pure-white border-l border-charcoal-100 max-w-lg w-full">
        <DrawerTitle hidden />
        <div className="bg-spruce-900 px-6 py-4 flex items-center justify-between border-b border-spruce-700/60 shadow-[inset_0_-1px_0_rgba(161,194,198,0.08)]">
          <div className="flex flex-col gap-0.5">
            <div className="flex items-center gap-1.5 text-[10.5px] font-semibold tracking-[0.14em] uppercase text-verdant-300">
              <span className="size-1.5 rounded-full bg-verdant-300 shadow-[0_0_6px_#abffae]" />
              Identity & Access Management
            </div>
            <h2 className="text-base font-semibold text-pure-white tracking-[-0.01em]">
              {props.id ? "Edit Team Member" : "Provision New User"}
            </h2>
          </div>
          <button
            type="button"
            className="size-8 rounded-[4px] border border-spruce-700/80 bg-spruce-800 text-pure-white hover:bg-spruce-700 hover:border-verdant-400/50 transition-all flex items-center justify-center cursor-pointer shadow-xs"
            onClick={handleClose}
            aria-label="Close"
          >
            <X className="size-4 text-pure-white stroke-[2.5]" />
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
              options={roleOptions}
              form={form}
              name="role"
              label="Workspace role"
              placeholder="Choose a role"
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
