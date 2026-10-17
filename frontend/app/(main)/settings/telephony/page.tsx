"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Phone,
  PhoneCall,
  Key,
  Copy,
  Check,
  ExternalLink,
  RefreshCw,
  Radio,
  Sparkles,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useTelephony } from "@/context/telephony-context";

export interface TwilioSettingsData {
  id?: number;
  organizationId: number;
  accountSid: string | null;
  authToken: string | null;
  apiKey: string | null;
  apiSecret: string | null;
  twimlAppSid: string | null;
  defaultCallerId: string | null;
  recordCalls: boolean;
  enabled: boolean;
  isConfigured: boolean;
}

export interface ExotelSettingsData {
  id?: number;
  organizationId: number;
  accountSid: string | null;
  apiKey: string | null;
  apiToken: string | null;
  subdomain: string | null;
  callerId: string | null;
  recordCalls: boolean;
  enabled: boolean;
  isConfigured: boolean;
}

export default function TelephonySettingsPage() {
  const { deviceState, openDialer } = useTelephony();

  const [activeTab, setActiveTab] = useState<"twilio" | "exotel">("twilio");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Twilio State
  const [accountSid, setAccountSid] = useState("");
  const [authToken, setAuthToken] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [twimlAppSid, setTwimlAppSid] = useState("");
  const [defaultCallerId, setDefaultCallerId] = useState("");
  const [recordCalls, setRecordCalls] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [isConfigured, setIsConfigured] = useState(false);

  // Exotel State
  const [exotelSid, setExotelSid] = useState("");
  const [exotelKey, setExotelKey] = useState("");
  const [exotelToken, setExotelToken] = useState("");
  const [exotelSubdomain, setExotelSubdomain] = useState("api.exotel.com");
  const [exotelCallerId, setExotelCallerId] = useState("");
  const [exotelRecordCalls, setExotelRecordCalls] = useState(true);
  const [exotelEnabled, setExotelEnabled] = useState(false);
  const [exotelIsConfigured, setExotelIsConfigured] = useState(false);

  const [hostOrigin, setHostOrigin] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHostOrigin(window.location.origin.replace(":3000", ":8000"));
    }
  }, []);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const [twRes, exoRes] = await Promise.allSettled([
        api.get<TwilioSettingsData>("/telephony/settings"),
        api.get<ExotelSettingsData>("/telephony/exotel/settings"),
      ]);

      if (twRes.status === "fulfilled") {
        const d = twRes.value.data;
        setAccountSid(d.accountSid || "");
        setAuthToken(d.authToken || "");
        setApiKey(d.apiKey || "");
        setApiSecret(d.apiSecret || "");
        setTwimlAppSid(d.twimlAppSid || "");
        setDefaultCallerId(d.defaultCallerId || "");
        setRecordCalls(d.recordCalls ?? true);
        setEnabled(d.enabled ?? false);
        setIsConfigured(d.isConfigured ?? false);
      }

      if (exoRes.status === "fulfilled") {
        const d = exoRes.value.data;
        setExotelSid(d.accountSid || "");
        setExotelKey(d.apiKey || "");
        setExotelToken(d.apiToken || "");
        setExotelSubdomain(d.subdomain || "api.exotel.com");
        setExotelCallerId(d.callerId || "");
        setExotelRecordCalls(d.recordCalls ?? true);
        setExotelEnabled(d.enabled ?? false);
        setExotelIsConfigured(d.isConfigured ?? false);
      }
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to load telephony settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  const handleSaveTwilio = async () => {
    setSaving(true);
    try {
      await api.put("/telephony/settings", {
        accountSid: accountSid.trim() || undefined,
        authToken: authToken.trim() || undefined,
        apiKey: apiKey.trim() || undefined,
        apiSecret: apiSecret.trim() || undefined,
        twimlAppSid: twimlAppSid.trim() || undefined,
        defaultCallerId: defaultCallerId.trim() || undefined,
        recordCalls,
        enabled,
      });
      toast.success("Twilio credentials updated successfully");
      fetchSettings();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save Twilio settings");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveExotel = async () => {
    setSaving(true);
    try {
      await api.put("/telephony/exotel/settings", {
        accountSid: exotelSid.trim() || undefined,
        apiKey: exotelKey.trim() || undefined,
        apiToken: exotelToken.trim() || undefined,
        subdomain: exotelSubdomain.trim() || "api.exotel.com",
        callerId: exotelCallerId.trim() || undefined,
        recordCalls: exotelRecordCalls,
        enabled: exotelEnabled,
      });
      toast.success("Exotel credentials updated successfully");
      fetchSettings();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save Exotel settings");
    } finally {
      setSaving(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Webhook URL copied to clipboard");
    setTimeout(() => setCopiedKey(null), 2500);
  };

  const voiceWebhookUrl = `${hostOrigin || "https://api.rhinover.com"}/telephony/webhooks/voice`;
  const incomingWebhookUrl = `${hostOrigin || "https://api.rhinover.com"}/telephony/webhooks/incoming`;
  const statusCallbackUrl = `${hostOrigin || "https://api.rhinover.com"}/telephony/webhooks/status`;
  const recordingCallbackUrl = `${hostOrigin || "https://api.rhinover.com"}/telephony/webhooks/recording`;
  const exotelCallbackUrl = `${hostOrigin || "https://api.rhinover.com"}/telephony/exotel/callback`;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 font-sans">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-charcoal-100 pb-5">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-[2px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-charcoal-100 mb-2">
            <Phone className="w-3.5 h-3.5 text-spruce-700" />
            Telephony & Cloud Outbound Dialers
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-spruce-900 font-display">
            Telephony Providers
          </h1>
          <p className="text-xs text-spruce-600 mt-1 max-w-2xl">
            Connect Twilio Voice for browser WebRTC dialers or Exotel for outbound cellular call bridging across India.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={fetchSettings}
            className="h-8 text-xs border-charcoal-200 gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>

          <Button
            size="sm"
            onClick={activeTab === "twilio" ? handleSaveTwilio : handleSaveExotel}
            disabled={saving}
            className="h-8 text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white shadow-xs cursor-pointer"
          >
            {saving ? "Saving…" : "Save Credentials"}
          </Button>
        </div>
      </div>

      {/* Provider Switcher Tabs */}
      <div className="flex items-center gap-2 p-1 bg-charcoal-mist/60 border border-charcoal-100 rounded-full w-fit">
        <button
          type="button"
          onClick={() => setActiveTab("twilio")}
          className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-[475] rounded-full transition-all cursor-pointer ${
            activeTab === "twilio"
              ? "bg-pure-white text-spruce-900 shadow-xs font-semibold"
              : "text-spruce-mist hover:text-spruce-900"
          }`}
        >
          <Radio className="w-3.5 h-3.5 text-[#0b363b]" />
          <span>Twilio WebRTC (Global Softphone)</span>
          {isConfigured && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("exotel")}
          className={`flex items-center gap-1.5 px-4 py-1.5 text-xs font-[475] rounded-full transition-all cursor-pointer ${
            activeTab === "exotel"
              ? "bg-pure-white text-spruce-900 shadow-xs font-semibold"
              : "text-spruce-mist hover:text-spruce-900"
          }`}
        >
          <Zap className="w-3.5 h-3.5 text-emerald-600" />
          <span>Exotel Cellular Bridge (India Outbound)</span>
          {exotelIsConfigured && (
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
          )}
        </button>
      </div>

      {/* ===================== TWILIO TAB ===================== */}
      {activeTab === "twilio" && (
        <div className="space-y-6">
          {/* Connection Status Banner */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                  deviceState === "ready"
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : deviceState === "error"
                    ? "bg-red-50 text-red-700 border-red-300"
                    : "bg-charcoal-100 text-spruce-mist border-charcoal-200"
                }`}
              >
                <Radio className="w-5 h-5" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-spruce-900">
                    WebRTC Device Status:
                  </span>
                  <span
                    className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-[2px] border ${
                      deviceState === "ready"
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : deviceState === "error"
                        ? "bg-red-50 text-red-700 border-red-300"
                        : "bg-charcoal-mist text-spruce-600 border-charcoal-200"
                    }`}
                  >
                    {deviceState === "ready"
                      ? "Connected & Ready to Call"
                      : deviceState === "error"
                      ? "Connection Error (Check Credentials)"
                      : "Offline / Unconfigured"}
                  </span>
                </div>
                <p className="text-[11px] text-spruce-mist mt-0.5">
                  {deviceState === "ready"
                    ? "Microphone access verified. Reps can dial contacts and receive incoming calls directly in the browser."
                    : "Ensure Twilio credentials, TwiML App SID, and outbound caller ID are configured below."}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <Button
                size="sm"
                variant="outline"
                onClick={() => openDialer()}
                className="h-8 text-xs border-charcoal-200 gap-1.5 font-semibold text-spruce-800 cursor-pointer"
              >
                <PhoneCall className="w-3.5 h-3.5 text-emerald-600" />
                Launch Dialer Modal
              </Button>
            </div>
          </div>

          {/* Twilio Settings Form */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-6 shadow-2xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-spruce-900 font-display">
                Twilio API Credentials
              </h2>
              <p className="text-xs text-spruce-mist mt-0.5">
                Retrieve these keys from your{" "}
                <a
                  href="https://console.twilio.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 hover:underline inline-flex items-center gap-0.5"
                >
                  Twilio Console
                  <ExternalLink className="w-3 h-3" />
                </a>
                .
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-[2px] bg-charcoal-mist/40 border border-charcoal-100">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={enabled}
                  onChange={(e) => setEnabled(e.target.checked)}
                  className="h-4 w-4 rounded accent-spruce-900 cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-spruce-900 block">
                    Enable In-App Softphone Calling
                  </span>
                  <span className="text-[11px] text-spruce-mist">
                    Enables WebRTC voice dialer across CRM pipeline and lead details.
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={recordCalls}
                  onChange={(e) => setRecordCalls(e.target.checked)}
                  className="h-4 w-4 rounded accent-spruce-900 cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-spruce-900 block">
                    Record Calls Automatically (Dual-Channel)
                  </span>
                  <span className="text-[11px] text-spruce-mist">
                    Recordings attach directly to contact timelines with audio player.
                  </span>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Twilio Account SID *
                </label>
                <Input
                  value={accountSid}
                  onChange={(e) => setAccountSid(e.target.value)}
                  placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Twilio Auth Token *
                </label>
                <Input
                  type="password"
                  value={authToken}
                  onChange={(e) => setAuthToken(e.target.value)}
                  placeholder="••••••••••••••••••••••••••••••••"
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Twilio API Key SID (SK...) *
                </label>
                <Input
                  value={apiKey}
                  onChange={(e) => setApiKey(e.target.value)}
                  placeholder="SKxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Twilio API Secret *
                </label>
                <Input
                  type="password"
                  value={apiSecret}
                  onChange={(e) => setApiSecret(e.target.value)}
                  placeholder="••••••••••••••••••••••••••••••••"
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  TwiML Voice App SID (AP...) *
                </label>
                <Input
                  value={twimlAppSid}
                  onChange={(e) => setTwimlAppSid(e.target.value)}
                  placeholder="APxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Default Outbound Caller ID (+E.164) *
                </label>
                <Input
                  value={defaultCallerId}
                  onChange={(e) => setDefaultCallerId(e.target.value)}
                  placeholder="+1 555 123 4567"
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Webhook URLs */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-6 shadow-2xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-spruce-900 font-display">
                Twilio Console Webhook Endpoints
              </h2>
              <p className="text-xs text-spruce-mist mt-0.5">
                Configure these webhook URLs in your Twilio Console to route outbound voice instructions and call recordings back into Rhinover.
              </p>
            </div>

            <div className="space-y-3 text-xs">
              <div className="p-3 bg-charcoal-mist/40 border border-charcoal-100 rounded-[2px] flex items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-spruce-900 block">
                    TwiML App Voice Request URL (POST):
                  </span>
                  <span className="font-mono text-spruce-700 text-[11px] select-all break-all">
                    {voiceWebhookUrl}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(voiceWebhookUrl, "voice")}
                  className="h-7 text-xs border-charcoal-200 shrink-0 gap-1 cursor-pointer"
                >
                  {copiedKey === "voice" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === "voice" ? "Copied" : "Copy"}
                </Button>
              </div>

              <div className="p-3 bg-charcoal-mist/40 border border-charcoal-100 rounded-[2px] flex items-center justify-between gap-3">
                <div>
                  <span className="font-semibold text-spruce-900 block">
                    Call Status Callback URL (POST):
                  </span>
                  <span className="font-mono text-spruce-700 text-[11px] select-all break-all">
                    {statusCallbackUrl}
                  </span>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyToClipboard(statusCallbackUrl, "status")}
                  className="h-7 text-xs border-charcoal-200 shrink-0 gap-1 cursor-pointer"
                >
                  {copiedKey === "status" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                  {copiedKey === "status" ? "Copied" : "Copy"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ===================== EXOTEL TAB ===================== */}
      {activeTab === "exotel" && (
        <div className="space-y-6">
          {/* Exotel Summary Banner */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center border ${
                  exotelIsConfigured
                    ? "bg-emerald-50 text-emerald-700 border-emerald-300"
                    : "bg-charcoal-100 text-spruce-mist border-charcoal-200"
                }`}
              >
                <Zap className="w-5 h-5" />
              </div>

              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-spruce-900">
                    Exotel Cellular Bridge Status:
                  </span>
                  <span
                    className={`text-[10.5px] font-semibold px-2 py-0.5 rounded-[2px] border ${
                      exotelIsConfigured
                        ? "bg-emerald-50 text-emerald-800 border-emerald-300"
                        : "bg-charcoal-mist text-spruce-600 border-charcoal-200"
                    }`}
                  >
                    {exotelIsConfigured
                      ? "Connected & Ready for 1-Click Dialing"
                      : "Unconfigured"}
                  </span>
                </div>
                <p className="text-[11px] text-spruce-mist mt-0.5">
                  When a rep clicks Call in Rhinover, Exotel rings the rep’s mobile phone first, then connects to the lead on cellular network.
                </p>
              </div>
            </div>
          </div>

          {/* Exotel Settings Form */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-6 shadow-2xs space-y-6">
            <div>
              <h2 className="text-sm font-bold text-spruce-900 font-display">
                Exotel Account & API Configuration
              </h2>
              <p className="text-xs text-spruce-mist mt-0.5">
                Obtain your API Key, Token, and Subdomain from your{" "}
                <a
                  href="https://my.exotel.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 hover:underline inline-flex items-center gap-0.5"
                >
                  Exotel Dashboard
                  <ExternalLink className="w-3 h-3" />
                </a>
                .
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-[2px] bg-charcoal-mist/40 border border-charcoal-100">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exotelEnabled}
                  onChange={(e) => setExotelEnabled(e.target.checked)}
                  className="h-4 w-4 rounded accent-spruce-900 cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-spruce-900 block">
                    Enable Exotel Telephony
                  </span>
                  <span className="text-[11px] text-spruce-mist">
                    Enables 1-click cellular bridge calling across leads and deals.
                  </span>
                </div>
              </label>

              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={exotelRecordCalls}
                  onChange={(e) => setExotelRecordCalls(e.target.checked)}
                  className="h-4 w-4 rounded accent-spruce-900 cursor-pointer"
                />
                <div>
                  <span className="text-xs font-bold text-spruce-900 block">
                    Record Calls Automatically
                  </span>
                  <span className="text-[11px] text-spruce-mist">
                    Call recordings will be fetched and synced to Rhinover call logs.
                  </span>
                </div>
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Exotel Account SID *
                </label>
                <Input
                  value={exotelSid}
                  onChange={(e) => setExotelSid(e.target.value)}
                  placeholder="e.g. your_company_account"
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Exotel API Key *
                </label>
                <Input
                  value={exotelKey}
                  onChange={(e) => setExotelKey(e.target.value)}
                  placeholder="e.g. 8a93b48..."
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Exotel API Token *
                </label>
                <Input
                  type="password"
                  value={exotelToken}
                  onChange={(e) => setExotelToken(e.target.value)}
                  placeholder="••••••••••••••••"
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Exotel Virtual Number (Exophone Caller ID) *
                </label>
                <Input
                  value={exotelCallerId}
                  onChange={(e) => setExotelCallerId(e.target.value)}
                  placeholder="080XXXXXXXX or +91..."
                  className="h-8 text-xs font-mono"
                />
                <span className="text-[10px] text-spruce-mist mt-0.5 block">
                  The purchased Exotel virtual number displayed to leads
                </span>
              </div>

              <div>
                <label className="block font-semibold text-spruce-900 mb-1">
                  Exotel API Subdomain
                </label>
                <Input
                  value={exotelSubdomain}
                  onChange={(e) => setExotelSubdomain(e.target.value)}
                  placeholder="api.exotel.com"
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>
          </div>

          {/* Exotel Webhook Callback */}
          <div className="bg-pure-white border border-charcoal-100 rounded-[2px] p-6 shadow-2xs space-y-4">
            <div>
              <h2 className="text-sm font-bold text-spruce-900 font-display">
                Exotel Status Callback Webhook
              </h2>
              <p className="text-xs text-spruce-mist mt-0.5">
                Paste this URL into your Exotel Passthru Applet or campaign settings to capture call completion statuses and recordings.
              </p>
            </div>

            <div className="p-3 bg-charcoal-mist/40 border border-charcoal-100 rounded-[2px] flex items-center justify-between gap-3 text-xs">
              <div>
                <span className="font-semibold text-spruce-900 block">
                  Exotel Status Callback URL (POST):
                </span>
                <span className="font-mono text-spruce-700 text-[11px] select-all break-all">
                  {exotelCallbackUrl}
                </span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() => copyToClipboard(exotelCallbackUrl, "exotel")}
                className="h-7 text-xs border-charcoal-200 shrink-0 gap-1 cursor-pointer"
              >
                {copiedKey === "exotel" ? <Check className="w-3 h-3 text-emerald-600" /> : <Copy className="w-3 h-3" />}
                {copiedKey === "exotel" ? "Copied" : "Copy"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
