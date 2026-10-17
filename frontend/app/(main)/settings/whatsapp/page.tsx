"use client";

import React, { useState, useEffect } from "react";
import {
  MessageSquare,
  ShieldCheck,
  Key,
  Copy,
  Check,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Save,
  Phone,
  Lock,
  Zap,
  Sparkles,
  Bot,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import {
  useWhatsAppSettingsApi,
  useWhatsAppUpdateSettingsApi,
} from "@/hooks/http-api/whatsapp/useWhatsAppApi";

export default function WhatsAppSettingsPage() {
  const { data: settings, isLoading } = useWhatsAppSettingsApi();
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Form State
  const [phoneNumberId, setPhoneNumberId] = useState("");
  const [wabaId, setWabaId] = useState("");
  const [accessToken, setAccessToken] = useState("");
  const [webhookVerifyToken, setWebhookVerifyToken] = useState("");
  const [businessPhoneNumber, setBusinessPhoneNumber] = useState("");
  const [enabled, setEnabled] = useState(false);
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [autoReplyTemplate, setAutoReplyTemplate] = useState(
    "Hi {{firstName}}, thank you for reaching out to {{companyName}}! We have received your inquiry regarding \"{{requirement}}\" and our team will connect with you shortly."
  );

  const [hostOrigin, setHostOrigin] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHostOrigin(window.location.origin);
    }
  }, []);

  useEffect(() => {
    if (settings) {
      setPhoneNumberId(settings.phoneNumberId || "");
      setWabaId(settings.wabaId || "");
      setAccessToken(settings.accessToken || "");
      setWebhookVerifyToken(settings.webhookVerifyToken || "rhinover_whatsapp_secret");
      setBusinessPhoneNumber(settings.businessPhoneNumber || "");
      setEnabled(settings.enabled || false);
      setAutoReplyEnabled(settings.autoReplyEnabled ?? true);
      if (settings.autoReplyTemplate) {
        setAutoReplyTemplate(settings.autoReplyTemplate);
      }
    }
  }, [settings]);

  const { mutate: updateSettings, isPending: isSaving } = useWhatsAppUpdateSettingsApi(() => {
    toast.success("WhatsApp settings updated successfully");
  });

  const handleSave = () => {
    updateSettings({
      phoneNumberId: phoneNumberId.trim() || undefined,
      wabaId: wabaId.trim() || undefined,
      accessToken: accessToken.trim() || undefined,
      webhookVerifyToken: webhookVerifyToken.trim() || undefined,
      businessPhoneNumber: businessPhoneNumber.trim() || undefined,
      enabled,
      autoReplyEnabled,
      autoReplyTemplate: autoReplyTemplate.trim() || undefined,
    });
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const webhookUrl = `${hostOrigin || "https://api.yourdomain.com"}/whatsapp/webhook`;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-200">
        <div>
          <h1 className="text-xl font-bold text-charcoal-900 flex items-center gap-2">
            <div className="size-8 rounded-lg bg-emerald-100 text-emerald-600 flex items-center justify-center">
              <MessageSquare className="size-4.5" />
            </div>
            WhatsApp Cloud API Settings
          </h1>
          <p className="text-xs text-charcoal-500 mt-1">
            Connect Meta WhatsApp Cloud API to send & receive messages directly inside Leads and Deals.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {settings?.isConfigured ? (
            <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <CheckCircle2 className="size-3.5" /> Active & Connected
            </span>
          ) : (
            <span className="flex items-center gap-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200 px-3 py-1 rounded-full">
              <AlertCircle className="size-3.5" /> Setup Required
            </span>
          )}
        </div>
      </div>

      {/* Main Credentials Card */}
      <div className="bg-pure-white rounded-lg border border-charcoal-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-charcoal-150">
          <div>
            <h3 className="text-sm font-semibold text-charcoal-900 flex items-center gap-1.5">
              <Key className="size-4 text-emerald-600" /> Meta Cloud API Credentials
            </h3>
            <p className="text-xs text-charcoal-500">
              Found under Meta App Dashboard &rarr; WhatsApp &rarr; API Setup
            </p>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-charcoal-700">Enable WhatsApp:</span>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-charcoal-700 block mb-1">
              Phone Number ID <span className="text-rose-500">*</span>
            </label>
            <Input
              value={phoneNumberId}
              onChange={(e) => setPhoneNumberId(e.target.value)}
              placeholder="e.g. 104859123456789"
              className="text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-charcoal-700 block mb-1">
              WhatsApp Business Account (WABA) ID
            </label>
            <Input
              value={wabaId}
              onChange={(e) => setWabaId(e.target.value)}
              placeholder="e.g. 109283746501928"
              className="text-xs"
            />
          </div>

          <div className="sm:col-span-2">
            <label className="text-xs font-medium text-charcoal-700 block mb-1">
              System User Permanent Access Token <span className="text-rose-500">*</span>
            </label>
            <Input
              type="password"
              value={accessToken}
              onChange={(e) => setAccessToken(e.target.value)}
              placeholder="EAABw..."
              className="text-xs font-mono"
            />
            <p className="text-[11px] text-charcoal-400 mt-1">
              Never share this token. It requires <code className="bg-charcoal-100 px-1 py-0.5 rounded">whatsapp_business_messaging</code> and <code className="bg-charcoal-100 px-1 py-0.5 rounded">whatsapp_business_management</code> permissions.
            </p>
          </div>

          <div>
            <label className="text-xs font-medium text-charcoal-700 block mb-1">
              Business Display Phone Number
            </label>
            <Input
              value={businessPhoneNumber}
              onChange={(e) => setBusinessPhoneNumber(e.target.value)}
              placeholder="e.g. +1 555-0199"
              className="text-xs"
            />
          </div>

          <div>
            <label className="text-xs font-medium text-charcoal-700 block mb-1">
              Webhook Verification Token
            </label>
            <Input
              value={webhookVerifyToken}
              onChange={(e) => setWebhookVerifyToken(e.target.value)}
              placeholder="e.g. rhinover_whatsapp_secret"
              className="text-xs font-mono"
            />
          </div>
        </div>

        <div className="pt-3 border-t border-charcoal-150 flex justify-end">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-emerald-600 hover:bg-emerald-700 text-pure-white text-xs gap-1.5 cursor-pointer"
          >
            {isSaving ? <Spinner className="size-3.5" /> : <Save className="size-3.5" />}
            Save Configuration
          </Button>
        </div>
      </div>

      {/* Inbound Speed-to-Lead Auto-Responder Card */}
      <div className="bg-pure-white rounded-lg border border-charcoal-200 p-6 shadow-xs space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-charcoal-150">
          <div className="flex items-center gap-2.5">
            <div className="size-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Bot className="size-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-charcoal-900 flex items-center gap-1.5">
                Speed-to-Lead WhatsApp Auto-Responder
                <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  Differentiator
                </span>
              </h3>
              <p className="text-xs text-charcoal-500">
                Instantly reply to inbound web inquiries captured via MagnetSDK before your competitor rep even dials.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-charcoal-600">
              {autoReplyEnabled ? "Enabled" : "Disabled"}
            </span>
            <Switch
              checked={autoReplyEnabled}
              onCheckedChange={setAutoReplyEnabled}
            />
          </div>
        </div>

        {autoReplyEnabled && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1">
            <div className="lg:col-span-7 space-y-3">
              <div>
                <label className="text-xs font-medium text-charcoal-700 block mb-1">
                  Message Template
                </label>
                <textarea
                  rows={4}
                  value={autoReplyTemplate}
                  onChange={(e) => setAutoReplyTemplate(e.target.value)}
                  placeholder="Type your WhatsApp greeting template..."
                  className="w-full text-xs font-sans rounded-md border border-charcoal-300 p-2.5 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-none"
                />
                <div className="flex items-center justify-between mt-1 text-[11px] text-charcoal-400">
                  <span>Supports markdown: *bold*, _italics_</span>
                  <span>{autoReplyTemplate.length} characters</span>
                </div>
              </div>

              <div>
                <label className="text-[11px] font-semibold text-charcoal-600 uppercase tracking-wider block mb-1.5">
                  Insert Personalization Variables
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { tag: "{{firstName}}", label: "First Name" },
                    { tag: "{{companyName}}", label: "Company" },
                    { tag: "{{requirement}}", label: "Inquiry Note" },
                    { tag: "{{slaMinutes}}", label: "SLA Target" },
                    { tag: "{{dealName}}", label: "Deal Name" },
                  ].map((item) => (
                    <button
                      key={item.tag}
                      type="button"
                      onClick={() => setAutoReplyTemplate((prev) => `${prev} ${item.tag}`)}
                      className="px-2 py-1 text-[11px] rounded bg-charcoal-100 hover:bg-emerald-50 hover:text-emerald-700 text-charcoal-700 border border-charcoal-200 transition-colors cursor-pointer flex items-center gap-1 font-mono"
                    >
                      <Sparkles className="size-2.5 text-emerald-600" />
                      {item.tag}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Live WhatsApp Mockup Card */}
            <div className="lg:col-span-5 flex flex-col justify-center">
              <label className="text-[11px] font-semibold text-charcoal-600 uppercase tracking-wider block mb-1.5">
                Live Visitor Preview
              </label>
              <div className="rounded-xl border border-[#d1d7db] bg-[#efeae2] p-4 shadow-inner relative overflow-hidden">
                <div className="text-[10px] text-center text-[#54656f] mb-3">
                  Today
                </div>
                <div className="max-w-[90%] ml-auto bg-[#d9fdd3] text-[#111b21] rounded-lg rounded-tr-none px-3 py-2 text-xs shadow-xs space-y-1">
                  <p className="whitespace-pre-wrap leading-relaxed text-[11px]">
                    {autoReplyTemplate
                      .replace(/\{\{\s*firstName\s*\}\}/gi, "Ananya")
                      .replace(/\{\{\s*companyName\s*\}\}/gi, "Rhinover Enterprise")
                      .replace(/\{\{\s*requirement\s*\}\}/gi, "API Integration")
                      .replace(/\{\{\s*slaMinutes\s*\}\}/gi, "15 minutes")
                      .replace(/\{\{\s*dealName\s*\}\}/gi, "Ananya — API Integration")}
                  </p>
                  <div className="flex items-center justify-end gap-1 text-[9px] text-[#667781]">
                    <span>10:42 AM</span>
                    <span className="text-[#53bdeb]">✓✓</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        <div className="pt-3 border-t border-charcoal-150 flex justify-end">
          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="bg-emerald-600 hover:bg-emerald-700 text-pure-white text-xs gap-1.5 cursor-pointer"
          >
            {isSaving ? <Spinner className="size-3.5" /> : <Save className="size-3.5" />}
            Save Auto-Responder
          </Button>
        </div>
      </div>

      {/* Meta Webhook Setup Instructions Card */}
      <div className="bg-charcoal-50/50 rounded-lg border border-charcoal-200 p-6 shadow-xs space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-charcoal-900 flex items-center gap-1.5">
            <ShieldCheck className="size-4 text-emerald-600" /> Meta Webhook Configuration
          </h3>
          <p className="text-xs text-charcoal-500 mt-0.5">
            Copy these details into your Meta Developer App &rarr; WhatsApp &rarr; Configuration to receive incoming messages & status ticks.
          </p>
        </div>

        <div className="space-y-3">
          <div>
            <label className="text-[11px] font-medium text-charcoal-600 block mb-1">
              Callback URL
            </label>
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={webhookUrl}
                className="text-xs font-mono bg-pure-white text-charcoal-800"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(webhookUrl, "webhook")}
                className="text-xs gap-1 cursor-pointer shrink-0"
              >
                {copiedKey === "webhook" ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                Copy
              </Button>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-medium text-charcoal-600 block mb-1">
              Verify Token
            </label>
            <div className="flex items-center gap-2">
              <Input
                readOnly
                value={webhookVerifyToken}
                className="text-xs font-mono bg-pure-white text-charcoal-800"
              />
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(webhookVerifyToken, "token")}
                className="text-xs gap-1 cursor-pointer shrink-0"
              >
                {copiedKey === "token" ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
                Copy
              </Button>
            </div>
          </div>
        </div>

        <div className="p-3 bg-emerald-50/60 rounded-md border border-emerald-200 text-xs text-emerald-900">
          <p className="font-medium mb-1">Required Webhook Fields to Subscribe:</p>
          <ul className="list-disc list-inside space-y-0.5 text-emerald-800 text-[11px]">
            <li><code className="bg-emerald-100/80 px-1 py-0.5 rounded">messages</code> (receives inbound messages and delivery status updates)</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
