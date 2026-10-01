import { FormContainer } from "@/components/common/form";
import { Button } from '@/components/ui/button';
import { useChangePasswordForm } from "@/hooks/components/forms/useChangePasswordForm";

import FormPasswordInputField from "../common/form/input-fields/form-password-input";
import { Modal } from "../common/modal";

export interface ChangePasswordFormProps {
    open: boolean;
    toggleModal: () => void;
}

export const ChangePasswordForm = (props: ChangePasswordFormProps) => {
    const { form, onSubmit, isPending, handleFormClose } = useChangePasswordForm(props.toggleModal);

    return (
        <Modal open={props.open} title="Change Password" onOpenChange={handleFormClose} >
            <FormContainer
                methods={form}
                onSubmit={form.handleSubmit(onSubmit)}
                footer={
                    <Button loading={isPending} fullWidth type="submit">
                        Submit
                    </Button>
                }
            >
                <FormPasswordInputField
                    form={form}
                    name="password"
                    label="Current Password"
                    placeholder="Enter your current password"
                    required
                />
                <FormPasswordInputField
                    form={form}
                    name="newPassword"
                    label="New Password"
                    placeholder="Enter new passwrod"
                    required
                />
                <FormPasswordInputField
                    form={form}
                    name="confirmPassword"
                    label="Confirm Password"
                    placeholder="Confirm Password"
                    required
                />
            </FormContainer>
        </Modal>
    )
}