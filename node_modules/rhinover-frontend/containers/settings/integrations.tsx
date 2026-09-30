'use client';

import React from 'react';
import { Container } from '@/components/common/container';
import { FormContainer } from '@/components/common/form';
import { FormTextInput } from '@/components/common/form/input-fields/form-text-input';
import { Button } from '@/components/ui/button';
import { Text } from '@/components/common/text';
import { useIntegrationsForm } from '@/hooks/components/forms/settings/useIntegrationsForm';
import { Spinner } from '@/components/ui/spinner';

const IntegrationsSettings = () => {
    const { form, onSubmit, isFetching, isUpdating } = useIntegrationsForm();

    if (isFetching) {
        return (
            <Container className="w-full h-full flex justify-center items-center">
                <Spinner />
            </Container>
        );
    }

    return (
        <Container className="w-full h-full max-w-2xl mx-auto py-8">
            <div className="mb-6">
                <Text variant="heading" className="text-2xl font-bold">Integrations Settings</Text>
                <Text color="secondary" className="mt-2">Manage your connected applications and tokens.</Text>
            </div>
            
            <div className="bg-white p-6 rounded-lg shadow-sm border">
                <Text variant="subheading" className="mb-4 text-lg font-semibold">Calendly Automation</Text>
                <Text color="secondary" className="mb-4 text-sm">
                    Enter your Calendly Personal Access Token (PAT) to enable automatic syncing of scheduled meetings, attendees, and engagements.
                </Text>
                
                <FormContainer
                    methods={form}
                    onSubmit={form.handleSubmit(onSubmit)}
                    footer={
                        <Button loading={isUpdating} type="submit" className="mt-4">
                            Save Changes
                        </Button>
                    }
                >
                    <FormTextInput
                        form={form}
                        name="calendlyPat"
                        label="Personal Access Token (PAT)"
                        placeholder="eyJhbGci..."
                        type="password"
                    />
                </FormContainer>
            </div>
        </Container>
    );
}

export default IntegrationsSettings;
