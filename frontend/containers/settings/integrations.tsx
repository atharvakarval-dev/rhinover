"use client";

import React from "react";
import { PlugZap, CheckCircle2, Shield } from "lucide-react";

import { Container } from "@/components/common/container";
import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useIntegrationsForm } from "@/hooks/components/forms/settings/useIntegrationsForm";

const IntegrationsSettings = () => {
  const { form, onSubmit, isFetching, isUpdating } = useIntegrationsForm();

  if (isFetching) {
    return (
      <div className="w-full h-full min-h-[300px] flex justify-center items-center">
        <Spinner variant="center" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-3xl mx-auto space-y-6">
      {/* Customer.io Architectural Header */}
      <div className="pb-2 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium tracking-wide uppercase bg-spruce-mist text-spruce-800 border border-spruce-200 mb-2">
          <PlugZap className="w-3 h-3 text-spruce-700" />
          Third-Party Connectors
        </div>
        <h1 className="text-3xl lg:text-4xl font-normal tracking-tight text-spruce-950 font-display">
          Calendly & Scheduling <span className="text-[#863d1c]">Sync</span>
        </h1>
        <p className="text-sm text-spruce-800/70 mt-1 max-w-xl font-light leading-relaxed">
          Connect your organization's Calendly instance to automatically record meetings, parse attendee emails, and log interactions into deal timelines.
        </p>
      </div>

      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100 space-y-6">
        <div>
          <h2 className="text-base font-normal text-spruce-950 font-display">
            Calendly Personal Access Token
          </h2>
          <p className="text-xs text-spruce-700/80 font-light mt-1">
            Generate an API token in your Calendly Integrations portal with read permissions. Tokens are encrypted at rest with AES-256.
          </p>
        </div>

        <FormContainer
          methods={form}
          onSubmit={form.handleSubmit(onSubmit)}
          footer={
            <div className="pt-2">
              <Button
                loading={isUpdating}
                type="submit"
                className="rounded-full px-6 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
              >
                Save Integration
              </Button>
            </div>
          }
        >
          <FormTextInput
            form={form}
            name="calendlyPat"
            label="Personal Access Token (PAT)"
            placeholder="eyJhbGciOi..."
            type="password"
          />
        </FormContainer>
      </div>
    </div>
  );
};

export default IntegrationsSettings;
