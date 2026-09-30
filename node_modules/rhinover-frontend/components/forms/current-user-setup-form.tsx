'use client';

import React from "react";
import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/common/modal";
import { useCurrentUserSetupForm } from "@/hooks/components/forms/useCurrentUserSetupForm";

export const CurrentUserSetupForm = () => {
  const { form, onSubmit, setupPending, isPending } = useCurrentUserSetupForm();

  return (
    <Modal showCloseButton={false} open={setupPending} title="Register Organisation" description="Your Organisation registration is required">
        <FormContainer
            methods={form}
            onSubmit={form.handleSubmit(onSubmit)}
            footer={
                <Button loading={isPending} fullWidth type="submit">
                    Submit
                </Button>
            }
        > 
            <FormTextInput
                form={form}
                name="name"
                label="Company Name"
                placeholder="Enter your company name"
                required
            />
            <FormTextInput
                form={form}
                name="phoneNumber"
                label="Phone Number"
                placeholder="Enter your phone number"
                required
            />
            <FormTextInput
                form={form}
                name="website"
                label="Website"
                placeholder="Enter your website URL"
                required
            />
            <FormTextInput
                form={form}
                name="industry"
                label="Industry"
                placeholder="Enter your industry name"
                required
            />
            <FormTextInput
                form={form}
                name="teamSize"
                label="Team Size"
                placeholder="Enter your team size"
                required
            />
        </FormContainer>
    </Modal>
  )
}
