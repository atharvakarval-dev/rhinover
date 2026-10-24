"use client";

import React, { useState, useEffect } from "react";
import { PlugZap, CheckCircle2, Shield, Code2, Copy, RefreshCw, Sparkles, ExternalLink } from "lucide-react";

import { Container } from "@/components/common/container";
import { FormContainer } from "@/components/common/form";
import { FormTextInput } from "@/components/common/form/input-fields/form-text-input";
import { Text } from "@/components/common/text";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { useIntegrationsForm } from "@/hooks/components/forms/settings/useIntegrationsForm";
import { getSdkApiKeysService, generateSdkApiKeyService, SdkApiKeyRecord } from "@/services/sdk/sdk-service";
import { AiSettingsCard } from "@/components/agent/ai-settings-card";
import { ConnectedEmailAccountsCard } from "@/components/emails/connected-email-accounts-card";
import { SlackIntegrationCard } from "@/components/slack/slack-integration-card";
import { toast } from "sonner";

const IntegrationsSettings = () => {
  const { form, onSubmit, isFetching, isUpdating } = useIntegrationsForm();
  const [sdkKeys, setSdkKeys] = useState<SdkApiKeyRecord[]>([]);
  const [isLoadingKeys, setIsLoadingKeys] = useState(false);
  const [isGeneratingKey, setIsGeneratingKey] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedSnippet, setCopiedSnippet] = useState(false);

  const loadSdkKeys = async () => {
    try {
      setIsLoadingKeys(true);
      const keys = await getSdkApiKeysService();
      setSdkKeys(keys || []);
    } catch {
      // ignore
    } finally {
      setIsLoadingKeys(false);
    }
  };

  useEffect(() => {
    loadSdkKeys();
  }, []);

  const handleGenerateKey = async () => {
    try {
      setIsGeneratingKey(true);
      await generateSdkApiKeyService();
      await loadSdkKeys();
      toast.success("Generated new Rhinover SDK Key!");
    } catch {
      toast.error("Failed to generate SDK Key.");
    } finally {
      setIsGeneratingKey(false);
    }
  };

  const activeApiKey = sdkKeys[0]?.apiKey || "rsk_loading_key...";

  const embedSnippet = `<!-- Rhinover Lead Capture & Chat SDK -->
<script src="https://cdn.rhinover.com/sdk/rhinover-sdk.js"></script>
<script>
  RhinoverSDK.init({
    apiKey: '${activeApiKey}',
    branding: {
      primaryColor: '#123e34',
      agentName: 'Rhinover Sales Specialist'
    }
  });
</script>`;

  const copyToClipboard = (text: string, type: "key" | "snippet") => {
    navigator.clipboard.writeText(text);
    if (type === "key") {
      setCopiedKey(true);
      setTimeout(() => setCopiedKey(false), 2000);
    } else {
      setCopiedSnippet(true);
      setTimeout(() => setCopiedSnippet(false), 2000);
    }
    toast.success("Copied to clipboard!");
  };

  if (isFetching) {
    return (
      <div className="w-full h-full min-h-[300px] flex justify-center items-center">
        <Spinner variant="center" />
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="pb-3 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
          <PlugZap className="w-3.5 h-3.5 text-spruce-700" />
          Third-Party Connectors & Developer Tools
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
          Integrations & Inboxes
        </h1>
        <p className="text-sm text-spruce-600 mt-1.5 max-w-xl font-normal leading-relaxed">
          Connect your sales inboxes (Google Workspace, Microsoft 365, SMTP), configure BYOK AI model keys, and deploy the Rhinover JavaScript SDK.
        </p>
      </div>

      {/* Connected Email Inboxes */}
      <ConnectedEmailAccountsCard />

      {/* Bring Your Own AI Key Card */}
      <AiSettingsCard />

      {/* Slack Workspace Integration */}
      <SlackIntegrationCard />

      {/* Rhinover SDK Card */}
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100 shadow-2xs space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-100">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-300 mb-2">
              <Sparkles className="size-3 text-emerald-600" />
              Rhinover SDK v2.0.0
            </div>
            <h2 className="text-lg font-semibold text-spruce-900">
              Web Lead Capture & Chat Widget SDK
            </h2>
            <p className="text-xs text-spruce-600 mt-1 max-w-xl">
              Embed a zero-dependency floating chat assistant or capture leads headlessly from your custom web forms. All inquiries are piped directly into your deal pipeline.
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={handleGenerateKey}
            disabled={isGeneratingKey}
            className="text-xs h-8 px-3 border-charcoal-100 text-spruce-700 hover:bg-[#f6f2e8] self-start sm:self-auto shrink-0"
          >
            <RefreshCw className={`size-3 mr-1.5 ${isGeneratingKey ? "animate-spin" : ""}`} />
            Generate New Key
          </Button>
        </div>

        {/* API Key Box */}
        <div className="space-y-1.5">
          <label className="text-xs font-semibold text-spruce-800">Your Rhinover SDK Key</label>
          <div className="flex items-center gap-2">
            <code className="flex-1 p-2.5 bg-[#f6f3eb] text-spruce-900 font-mono text-xs rounded border border-charcoal-100 select-all overflow-x-auto">
              {activeApiKey}
            </code>
            <Button
              size="sm"
              variant="outline"
              onClick={() => copyToClipboard(activeApiKey, "key")}
              className="text-xs h-9 px-3 border-charcoal-100 text-spruce-700 hover:bg-[#f6f2e8] shrink-0"
            >
              {copiedKey ? <CheckCircle2 className="size-3.5 text-emerald-600 mr-1" /> : <Copy className="size-3.5 mr-1" />}
              {copiedKey ? "Copied" : "Copy Key"}
            </Button>
          </div>
        </div>

        {/* 1-Line Embed Snippet */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-spruce-800 flex items-center gap-1.5">
              <Code2 className="size-3.5 text-spruce-600" />
              1-Line Embed Code (HTML / WordPress / Webflow)
            </label>
            <button
              type="button"
              onClick={() => copyToClipboard(embedSnippet, "snippet")}
              className="text-[11px] font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1"
            >
              {copiedSnippet ? <CheckCircle2 className="size-3" /> : <Copy className="size-3" />}
              {copiedSnippet ? "Copied" : "Copy Snippet"}
            </button>
          </div>
          <pre className="p-3 bg-[#122824] text-emerald-300 rounded font-mono text-[11.5px] leading-relaxed overflow-x-auto border border-spruce-900">
            {embedSnippet}
          </pre>
        </div>
      </div>


      {/* Calendly Integration Card */}
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100 shadow-2xs space-y-6">
        <div>
          <h2 className="text-base font-semibold text-spruce-900">
            Calendly Scheduling Sync
          </h2>
          <p className="text-xs text-spruce-600 font-normal mt-1">
            Connect your organization&apos;s Calendly instance to automatically record meetings, parse attendee emails, and log interactions into deal timelines.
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
