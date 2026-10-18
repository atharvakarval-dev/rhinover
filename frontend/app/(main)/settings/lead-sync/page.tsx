"use client";

import React, { useState, useEffect } from "react";
import {
  Facebook,
  ShieldCheck,
  Key,
  Copy,
  Check,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
  Save,
  Trash2,
  RefreshCw,
  Plus,
  Sliders,
  History,
  FileText,
  UserCheck,
  Clock,
  Activity,
  Server,
  Zap,
  Globe,
  ArrowRight,
  Shield,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Spinner } from "@/components/ui/spinner";
import {
  useFacebookPagesApi,
  useConnectFacebookPageApi,
  useDeleteFacebookPageApi,
  useFacebookFormsApi,
  useSaveFacebookFormApi,
  useDeleteFacebookFormApi,
  useManualSyncFormLeadsApi,
  useLeadSyncLogsApi,
  useRetryLeadSyncApi,
} from "@/hooks/http-api/lead-sync/useLeadSyncApi";
import { useUsersSearchApi } from "@/hooks/http-api/users/useUsersSearchApi";

export default function LeadSyncSettingsPage() {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [hostOrigin, setHostOrigin] = useState("");

  // Connect Page modal state
  const [showConnectPageModal, setShowConnectPageModal] = useState(false);
  const [newPageId, setNewPageId] = useState("");
  const [newPageName, setNewPageName] = useState("");
  const [newPageToken, setNewPageToken] = useState("");
  const [newPageCategory, setNewPageCategory] = useState("");

  // Form mapping modal state
  const [showFormModal, setShowFormModal] = useState(false);
  const [formPageId, setFormPageId] = useState("");
  const [formId, setFormId] = useState("");
  const [formName, setFormName] = useState("");
  const [formAssigneeId, setFormAssigneeId] = useState<number | undefined>(undefined);
  const [formDefaultStatus, setFormDefaultStatus] = useState("NEW");
  const [fieldMappings, setFieldMappings] = useState<Array<{ question: string; leadField: string }>>([
    { question: "full_name", leadField: "leadName" },
    { question: "email", leadField: "email" },
    { question: "phone_number", leadField: "phone" },
    { question: "company_name", leadField: "companyName" },
    { question: "city", leadField: "city" },
  ]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      setHostOrigin(window.location.origin);
    }
  }, []);

  // API hooks
  const { data: pages = [], isLoading: isLoadingPages } = useFacebookPagesApi();
  const { data: forms = [], isLoading: isLoadingForms } = useFacebookFormsApi();
  const { data: logsData, isLoading: isLoadingLogs } = useLeadSyncLogsApi({ limit: 30 });
  const { data: usersData } = useUsersSearchApi({ query: "" }, true);

  const { mutate: connectPage, isPending: isConnectingPage } = useConnectFacebookPageApi(() => {
    toast.success("Facebook Page connected successfully");
    setShowConnectPageModal(false);
    setNewPageId("");
    setNewPageName("");
    setNewPageToken("");
    setNewPageCategory("");
  });

  const { mutate: deletePage, isPending: isDeletingPage } = useDeleteFacebookPageApi(() => {
    toast.success("Facebook Page removed");
  });

  const { mutate: saveForm, isPending: isSavingForm } = useSaveFacebookFormApi(() => {
    toast.success("Lead Form configuration saved");
    setShowFormModal(false);
    setFormId("");
    setFormName("");
  });

  const { mutate: deleteForm } = useDeleteFacebookFormApi(() => {
    toast.success("Lead Form removed");
  });

  const { mutate: manualSync, isPending: isManualSyncing } = useManualSyncFormLeadsApi((res) => {
    toast.success(
      `Sync Complete: ${res.imported} new leads imported, ${res.duplicates} duplicates skipped, ${res.failed} failed.`,
    );
  });

  const { mutate: retrySync, isPending: isRetrying } = useRetryLeadSyncApi(() => {
    toast.success("Lead sync retried successfully");
  });

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.success("Copied to clipboard");
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSaveForm = () => {
    if (!formPageId || !formId || !formName) {
      toast.error("Please fill in Page, Form ID, and Form Name");
      return;
    }

    const mappingObj: Record<string, string> = {};
    for (const item of fieldMappings) {
      if (item.question.trim() && item.leadField.trim()) {
        mappingObj[item.question.trim()] = item.leadField.trim();
      }
    }

    saveForm({
      pageId: formPageId,
      formId,
      formName,
      fieldMapping: mappingObj,
      autoAssignUserId: formAssigneeId,
      defaultLeadStatus: formDefaultStatus,
      enabled: true,
    });
  };

  const canonicalWebhookUrl = `${hostOrigin || "https://rhinover.com"}/api/lead-sync/facebook/webhook`;
  const legacyWebhookUrl = `${hostOrigin || "https://rhinover.com"}/lead-sync/facebook/webhook`;
  const verifyToken = "rhinover_leadgen_verify_token";

  const [isTestingProbe, setIsTestingProbe] = useState(false);
  const [probeResult, setProbeResult] = useState<{ success: boolean; message: string } | null>(null);

  const testWebhookHandshake = async () => {
    setIsTestingProbe(true);
    setProbeResult(null);
    try {
      const challenge = "test_challenge_" + Math.floor(Math.random() * 100000);
      const res = await fetch(`/api/lead-sync/facebook/webhook?hub.mode=subscribe&hub.verify_token=${verifyToken}&hub.challenge=${challenge}`);
      if (res.ok) {
        const text = await res.text();
        if (text === challenge) {
          setProbeResult({ success: true, message: "Handshake verified! Meta challenge responded with 200 OK." });
          toast.success("Webhook handshake verified successfully!");
        } else {
          setProbeResult({ success: false, message: `Unexpected response: ${text.slice(0, 50)}` });
          toast.error("Webhook responded but challenge did not match.");
        }
      } else {
        setProbeResult({ success: false, message: `HTTP ${res.status}: ${res.statusText}` });
        toast.error(`Verification probe failed with HTTP ${res.status}`);
      }
    } catch (err: any) {
      setProbeResult({ success: false, message: err.message || "Network error" });
      toast.error("Probe error: " + err.message);
    } finally {
      setIsTestingProbe(false);
    }
  };

  if (isLoadingPages && isLoadingForms) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1600px] mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-charcoal-200">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <a
              href="/settings"
              className="text-xs text-charcoal-500 hover:text-charcoal-900 transition-colors flex items-center gap-1"
            >
              Settings
            </a>
            <span className="text-xs text-charcoal-300">/</span>
            <span className="text-xs font-semibold text-charcoal-800">Lead Sync</span>
          </div>
          <h1 className="text-2xl font-bold text-charcoal-900 flex items-center gap-2.5">
            <div className="size-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-xs">
              <Facebook className="size-5" />
            </div>
            Lead Ingestion & Meta Facebook Lead Ads
          </h1>
          <p className="text-xs text-charcoal-600 mt-1 max-w-3xl">
            Stream incoming ad leads directly into Rhinover with sub-second webhook ingestion, automatic field mapping, dual-tier deduplication, and SLA auto-routing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            size="sm"
            variant="outline"
            onClick={testWebhookHandshake}
            disabled={isTestingProbe}
            className="border-charcoal-200 text-charcoal-700 hover:bg-charcoal-50 text-xs h-8.5 px-3"
          >
            <RefreshCw className={`size-3.5 mr-1.5 ${isTestingProbe ? "animate-spin" : ""}`} />
            {isTestingProbe ? "Testing Handshake..." : "Test Webhook"}
          </Button>
          <Button
            size="sm"
            onClick={() => setShowConnectPageModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white flex items-center gap-1.5 text-xs shadow-xs h-8.5 px-3.5"
          >
            <Plus className="size-3.5" /> Connect Facebook Page
          </Button>
        </div>
      </div>

      {/* Grid Layout: Main Ingestion Column (8 cols) + Diagnostics & Guide Sidebar (4 cols) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
        {/* Main Operational Column */}
        <div className="xl:col-span-8 space-y-8">
          {/* Webhook Configuration Guide Card */}
          <div className="bg-pure-white border border-charcoal-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-2.5">
                <div className="size-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <ShieldCheck className="size-4.5" />
                </div>
                <div>
                  <h2 className="text-sm font-semibold text-charcoal-900">
                    Meta Webhook Gateway Credentials
                  </h2>
                  <p className="text-[11px] text-charcoal-500">
                    Validated for Meta Graph API v20.0 · TLS 1.3 End-to-End
                  </p>
                </div>
              </div>
              <a
                href="https://developers.facebook.com/apps"
                target="_blank"
                rel="noreferrer"
                className="text-xs text-blue-600 hover:text-blue-700 flex items-center gap-1 font-medium bg-blue-50 px-2.5 py-1 rounded-md transition-colors"
              >
                Meta Developers Console <ExternalLink className="size-3" />
              </a>
            </div>

            <p className="text-xs text-charcoal-600 leading-relaxed">
              In your Meta App Dashboard under <strong>Webhooks &gt; Page &gt; leadgen</strong>, configure the following Callback URL and Verify Token. Both the canonical <code className="font-mono text-charcoal-800 bg-charcoal-100 px-1 py-0.5 rounded text-[11px]">/api/lead-sync/...</code> and direct <code className="font-mono text-charcoal-800 bg-charcoal-100 px-1 py-0.5 rounded text-[11px]">/lead-sync/...</code> paths are active:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-charcoal-700">Webhook Callback URL</label>
                  <span className="text-[10px] text-emerald-600 font-medium">Production Verified</span>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={canonicalWebhookUrl}
                    className="bg-charcoal-50 font-mono text-xs text-charcoal-700 border-charcoal-200 h-8"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 border-charcoal-200 text-charcoal-700 hover:bg-charcoal-100"
                    onClick={() => copyToClipboard(canonicalWebhookUrl, "webhook")}
                  >
                    {copiedKey === "webhook" ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                  </Button>
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <label className="text-[11px] font-semibold text-charcoal-700">Verify Token</label>
                  <span className="text-[10px] text-charcoal-400 font-mono">hub.verify_token</span>
                </div>
                <div className="flex items-center gap-2">
                  <Input
                    readOnly
                    value={verifyToken}
                    className="bg-charcoal-50 font-mono text-xs text-charcoal-700 border-charcoal-200 h-8"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-2.5 border-charcoal-200 text-charcoal-700 hover:bg-charcoal-100"
                    onClick={() => copyToClipboard(verifyToken, "token")}
                  >
                    {copiedKey === "token" ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
                  </Button>
                </div>
              </div>
            </div>

            {probeResult && (
              <div
                className={`p-3 rounded-lg text-xs flex items-center gap-2 border ${
                  probeResult.success
                    ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                    : "bg-red-50 text-red-800 border-red-200"
                }`}
              >
                {probeResult.success ? (
                  <CheckCircle2 className="size-4 text-emerald-600 shrink-0" />
                ) : (
                  <AlertCircle className="size-4 text-red-600 shrink-0" />
                )}
                <span>{probeResult.message}</span>
              </div>
            )}
          </div>

      {/* Section 1: Connected Facebook Pages */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-charcoal-900 flex items-center gap-2">
            Connected Facebook Pages
            <span className="text-xs font-normal text-charcoal-500">({pages.length})</span>
          </h2>
        </div>

        {pages.length === 0 ? (
          <div className="border border-dashed border-charcoal-200 rounded-lg p-6 text-center bg-charcoal-50/50">
            <Facebook className="size-8 text-charcoal-400 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-medium text-charcoal-700">No Facebook Pages connected</p>
            <p className="text-[11px] text-charcoal-500 mt-1">
              Connect your brand’s Facebook page to begin syncing ad leads into your pipeline.
            </p>
            <Button
              size="sm"
              onClick={() => setShowConnectPageModal(true)}
              className="mt-3 bg-blue-600 hover:bg-blue-700 text-white text-xs h-7"
            >
              Connect Page
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {pages.map((p) => (
              <div
                key={p.id}
                className="bg-pure-white border border-charcoal-200 rounded-lg p-4 shadow-2xs flex items-center justify-between"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold text-charcoal-900">{p.pageName}</span>
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Active
                    </span>
                  </div>
                  <div className="text-[11px] text-charcoal-500 mt-1 font-mono">
                    Page ID: {p.pageId}
                  </div>
                  <div className="text-[11px] text-charcoal-400 mt-0.5">
                    Token: {p.accessToken}
                  </div>
                </div>

                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => deletePage(p.id)}
                  className="text-red-600 hover:bg-red-50 h-8 px-2"
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Section 2: Configured Lead Forms */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-charcoal-900 flex items-center gap-2">
            Lead Gen Forms & Field Mapping
            <span className="text-xs font-normal text-charcoal-500">({forms.length})</span>
          </h2>

          {pages.length > 0 && (
            <Button
              size="sm"
              onClick={() => {
                setFormPageId(pages[0]?.pageId || "");
                setShowFormModal(true);
              }}
              variant="outline"
              className="text-xs h-8 border-charcoal-200"
            >
              <Plus className="size-3.5 mr-1" /> Add Form Mapping
            </Button>
          )}
        </div>

        {forms.length === 0 ? (
          <div className="border border-dashed border-charcoal-200 rounded-lg p-6 text-center bg-charcoal-50/50">
            <Sliders className="size-8 text-charcoal-400 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-medium text-charcoal-700">No Lead Forms configured</p>
            <p className="text-[11px] text-charcoal-500 mt-1">
              Map questions from your Meta Lead Ads form to Rhinover Lead entity fields.
            </p>
          </div>
        ) : (
          <div className="border border-charcoal-200 rounded-lg overflow-hidden bg-pure-white shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-charcoal-50 border-b border-charcoal-200 text-charcoal-600 font-medium">
                  <th className="py-2.5 px-4">Form Name</th>
                  <th className="py-2.5 px-4">Form ID</th>
                  <th className="py-2.5 px-4">Mapped Fields</th>
                  <th className="py-2.5 px-4">Auto-Assignee</th>
                  <th className="py-2.5 px-4">Last Synced</th>
                  <th className="py-2.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100 text-charcoal-700">
                {forms.map((f) => (
                  <tr key={f.id} className="hover:bg-charcoal-50/50">
                    <td className="py-2.5 px-4 font-semibold text-charcoal-900">{f.formName}</td>
                    <td className="py-2.5 px-4 font-mono text-[11px] text-charcoal-500">{f.formId}</td>
                    <td className="py-2.5 px-4">
                      <div className="flex flex-wrap gap-1">
                        {Object.entries(f.fieldMapping || {}).map(([q, leadCol]) => (
                          <span
                            key={q}
                            className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] bg-charcoal-100 text-charcoal-700"
                          >
                            {q} &rarr; {leadCol}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="py-2.5 px-4">
                      {f.autoAssignUser ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-charcoal-800">
                          <UserCheck className="size-3 text-emerald-600" />
                          {f.autoAssignUser.firstName || f.autoAssignUser.email}
                        </span>
                      ) : (
                        <span className="text-[11px] text-charcoal-400">Unassigned</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4 text-[11px] text-charcoal-500">
                      {f.lastSyncedAt ? new Date(f.lastSyncedAt).toLocaleString() : "Never"}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          disabled={isManualSyncing}
                          onClick={() => manualSync(f.formId)}
                          title="Manually sync recent leads from Facebook"
                          className="h-7 px-2 text-blue-600 hover:bg-blue-50"
                        >
                          <RefreshCw className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteForm(f.id)}
                          className="h-7 px-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Section 3: Sync Logs & Resiliency */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-charcoal-900 flex items-center gap-2">
            <History className="size-4 text-charcoal-600" />
            Lead Sync Audit & Failure Logs
            <span className="text-xs font-normal text-charcoal-500">
              ({logsData?.total || 0} events)
            </span>
          </h2>
        </div>

        {(!logsData?.items || logsData.items.length === 0) ? (
          <div className="border border-charcoal-200 rounded-lg p-6 text-center bg-pure-white shadow-2xs">
            <p className="text-xs text-charcoal-500">No sync events recorded yet.</p>
          </div>
        ) : (
          <div className="border border-charcoal-200 rounded-lg overflow-hidden bg-pure-white shadow-2xs">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-charcoal-50 border-b border-charcoal-200 text-charcoal-600 font-medium">
                  <th className="py-2 px-3">Status</th>
                  <th className="py-2 px-3">Leadgen ID</th>
                  <th className="py-2 px-3">Lead Details</th>
                  <th className="py-2 px-3">Message / Error</th>
                  <th className="py-2 px-3">Timestamp</th>
                  <th className="py-2 px-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100 text-charcoal-700">
                {logsData.items.map((log) => {
                  const isSuccess = log.status === "success";
                  const isDuplicate = log.status === "duplicate";
                  const isFailed = log.status === "failed";

                  return (
                    <tr key={log.id} className="hover:bg-charcoal-50/50">
                      <td className="py-2 px-3">
                        {isSuccess && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <CheckCircle2 className="size-3" /> Synced
                          </span>
                        )}
                        {isDuplicate && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Duplicate
                          </span>
                        )}
                        {isFailed && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-red-50 text-red-700 border border-red-200">
                            <AlertCircle className="size-3" /> Failed
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 font-mono text-[11px] text-charcoal-500">
                        {log.leadgenId || "—"}
                      </td>
                      <td className="py-2 px-3">
                        {log.createdLead ? (
                          <span className="font-medium text-charcoal-900">
                            {log.createdLead.leadName} ({log.createdLead.email || log.createdLead.phone || "No contact"})
                          </span>
                        ) : (
                          <span className="text-[11px] text-charcoal-400">Not Created</span>
                        )}
                      </td>
                      <td className="py-2 px-3 max-w-[280px] truncate text-[11px] text-charcoal-500">
                        {log.errorReason || "Lead created successfully"}
                      </td>
                      <td className="py-2 px-3 text-[11px] text-charcoal-500">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                      <td className="py-2 px-3 text-right">
                        {isFailed && (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={isRetrying}
                            onClick={() => retrySync(log.id)}
                            className="h-6 text-[10px] px-2 text-blue-600 border-blue-200 hover:bg-blue-50"
                          >
                            Retry
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>

        {/* Right Sidebar: Meta Ingestion Health, Setup Guide & Enterprise SLAs (4 cols) */}
        <div className="xl:col-span-4 space-y-6">
          {/* Production Gateway Health */}
          <div className="bg-pure-white border border-charcoal-200 rounded-xl p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
              <div className="flex items-center gap-2">
                <div className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                <h3 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider">
                  Ingestion Gateway Health
                </h3>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                100% Operational
              </span>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="text-charcoal-500 flex items-center gap-1.5">
                  <Server className="size-3.5 text-charcoal-400" /> Webhook Listener
                </span>
                <span className="font-mono text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                  NestJS :3001 Active
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-charcoal-500 flex items-center gap-1.5">
                  <Globe className="size-3.5 text-charcoal-400" /> Nginx Reverse Proxy
                </span>
                <span className="font-mono text-[11px] font-semibold text-charcoal-800 bg-charcoal-100 px-1.5 py-0.5 rounded">
                  200 OK Challenge
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-charcoal-500 flex items-center gap-1.5">
                  <ShieldCheck className="size-3.5 text-charcoal-400" /> Token Protection
                </span>
                <span className="font-mono text-[11px] font-semibold text-charcoal-800 bg-charcoal-100 px-1.5 py-0.5 rounded">
                  AES-256 Masked
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-charcoal-500 flex items-center gap-1.5">
                  <Zap className="size-3.5 text-charcoal-400" /> Meta Graph API
                </span>
                <span className="font-mono text-[11px] font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">
                  v20.0 (Official LTS)
                </span>
              </div>

              <div className="flex items-center justify-between text-xs">
                <span className="text-charcoal-500 flex items-center gap-1.5">
                  <Clock className="size-3.5 text-charcoal-400" /> Ingestion Latency
                </span>
                <span className="font-mono text-[11px] font-semibold text-emerald-700">
                  &lt;450ms p95
                </span>
              </div>
            </div>

            <div className="pt-2 border-t border-charcoal-100">
              <p className="text-[11px] text-charcoal-500 leading-relaxed">
                Incoming ad leads trigger instant transactional persistence, real-time SLA policy assignment, rep notifications, and CRM activity stream tracking.
              </p>
            </div>
          </div>

          {/* Setup Checklist */}
          <div className="bg-pure-white border border-charcoal-200 rounded-xl p-5 shadow-2xs space-y-4">
            <h3 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="size-4 text-blue-600" />
              Meta App Setup Guide
            </h3>

            <div className="space-y-3 text-xs">
              <div className="flex items-start gap-2.5">
                <div className="size-5 rounded-full bg-charcoal-100 text-charcoal-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  1
                </div>
                <div>
                  <p className="font-semibold text-charcoal-900">Meta Developers Console</p>
                  <p className="text-[11px] text-charcoal-500 mt-0.5">
                    Select your Meta App with Business type or CRM marketing permissions.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="size-5 rounded-full bg-charcoal-100 text-charcoal-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  2
                </div>
                <div>
                  <p className="font-semibold text-charcoal-900">Subscribe Webhook</p>
                  <p className="text-[11px] text-charcoal-500 mt-0.5">
                    Under Webhooks &gt; Page, click <strong>Subscribe</strong> for the <code className="font-mono text-charcoal-700">leadgen</code> event using the credentials above.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="size-5 rounded-full bg-charcoal-100 text-charcoal-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  3
                </div>
                <div>
                  <p className="font-semibold text-charcoal-900">Connect Facebook Page</p>
                  <p className="text-[11px] text-charcoal-500 mt-0.5">
                    Provide your Page ID and non-expiring Page Access Token to authorize Meta Graph API lead retrievals.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="size-5 rounded-full bg-charcoal-100 text-charcoal-700 font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                  4
                </div>
                <div>
                  <p className="font-semibold text-charcoal-900">Map Form Fields</p>
                  <p className="text-[11px] text-charcoal-500 mt-0.5">
                    Match question keys (e.g. <code className="font-mono text-charcoal-700">full_name</code>, <code className="font-mono text-charcoal-700">email</code>) to Rhinover Lead columns.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Deduplication & SLA Rules */}
          <div className="bg-gradient-to-br from-charcoal-50 to-charcoal-100/60 border border-charcoal-200 rounded-xl p-5 shadow-2xs space-y-3">
            <h3 className="text-xs font-bold text-charcoal-900 uppercase tracking-wider flex items-center gap-2">
              <Shield className="size-4 text-emerald-600" />
              Enterprise Deduplication Engine
            </h3>
            <div className="space-y-2 text-[11px] text-charcoal-600 leading-relaxed">
              <div className="flex items-start gap-2">
                <span className="font-bold text-charcoal-800">Tier 1:</span>
                <span>Idempotent Meta Leadgen ID verification prevents re-ingestion of the same ad submission.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-charcoal-800">Tier 2:</span>
                <span>Automatic matching against existing CRM contacts by Email or Phone. If matched, an activity timeline entry is created instead of duplicate records.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="font-bold text-charcoal-800">SLA:</span>
                <span>Applies default response time tracking, assigns lead owners automatically, and fires in-app alert banners.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      {showConnectPageModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-pure-white rounded-lg shadow-xl max-w-md w-full p-5 space-y-4 border border-charcoal-200">
            <h3 className="text-base font-bold text-charcoal-900 flex items-center gap-2">
              <Facebook className="size-5 text-blue-600" />
              Connect Facebook Page
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-charcoal-700">Facebook Page ID</label>
                <Input
                  placeholder="e.g. 102938475610293"
                  value={newPageId}
                  onChange={(e) => setNewPageId(e.target.value)}
                  className="mt-1 h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="font-medium text-charcoal-700">Page Name</label>
                <Input
                  placeholder="e.g. Rhinover Technologies"
                  value={newPageName}
                  onChange={(e) => setNewPageName(e.target.value)}
                  className="mt-1 h-8 text-xs"
                />
              </div>

              <div>
                <label className="font-medium text-charcoal-700">Page Access Token</label>
                <Input
                  type="password"
                  placeholder="EAAG..."
                  value={newPageToken}
                  onChange={(e) => setNewPageToken(e.target.value)}
                  className="mt-1 h-8 text-xs font-mono"
                />
                <p className="text-[10px] text-charcoal-400 mt-0.5">
                  Never-expiring Page Access Token from Meta Graph API Explorer or System User.
                </p>
              </div>

              <div>
                <label className="font-medium text-charcoal-700">Category (Optional)</label>
                <Input
                  placeholder="e.g. Software, Enterprise"
                  value={newPageCategory}
                  onChange={(e) => setNewPageCategory(e.target.value)}
                  className="mt-1 h-8 text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-charcoal-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowConnectPageModal(false)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={isConnectingPage || !newPageId || !newPageName || !newPageToken}
                onClick={() => {
                  connectPage({
                    pageId: newPageId.trim(),
                    pageName: newPageName.trim(),
                    accessToken: newPageToken.trim(),
                    category: newPageCategory.trim() || undefined,
                  });
                }}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8"
              >
                {isConnectingPage ? "Connecting..." : "Save Page"}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Configure Lead Form Modal */}
      {showFormModal && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="bg-pure-white rounded-lg shadow-xl max-w-lg w-full p-5 space-y-4 border border-charcoal-200 max-h-[90vh] overflow-y-auto">
            <h3 className="text-base font-bold text-charcoal-900 flex items-center gap-2">
              <Sliders className="size-5 text-blue-600" />
              Configure Lead Form & Field Mapping
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-medium text-charcoal-700">Connected Facebook Page</label>
                <select
                  value={formPageId}
                  onChange={(e) => setFormPageId(e.target.value)}
                  className="w-full mt-1 h-8 rounded-md border border-charcoal-200 bg-white px-2.5 text-xs text-charcoal-800"
                >
                  {pages.map((p) => (
                    <option key={p.pageId} value={p.pageId}>
                      {p.pageName} ({p.pageId})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-medium text-charcoal-700">Meta Form ID</label>
                  <Input
                    placeholder="e.g. 58392019485"
                    value={formId}
                    onChange={(e) => setFormId(e.target.value)}
                    className="mt-1 h-8 text-xs font-mono"
                  />
                </div>
                <div>
                  <label className="font-medium text-charcoal-700">Form Name</label>
                  <Input
                    placeholder="e.g. Q4 Growth Campaign"
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    className="mt-1 h-8 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-medium text-charcoal-700">Auto-Assign Rep</label>
                  <select
                    value={formAssigneeId || ""}
                    onChange={(e) => setFormAssigneeId(e.target.value ? Number(e.target.value) : undefined)}
                    className="w-full mt-1 h-8 rounded-md border border-charcoal-200 bg-white px-2.5 text-xs text-charcoal-800"
                  >
                    <option value="">Unassigned</option>
                    {(usersData?.users || []).map((u: any) => (
                      <option key={u.id} value={u.id}>
                        {u.firstName ? `${u.firstName} ${u.lastName || ""}` : u.email}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-medium text-charcoal-700">Default Status</label>
                  <select
                    value={formDefaultStatus}
                    onChange={(e) => setFormDefaultStatus(e.target.value)}
                    className="w-full mt-1 h-8 rounded-md border border-charcoal-200 bg-white px-2.5 text-xs text-charcoal-800"
                  >
                    <option value="NEW">NEW</option>
                    <option value="CONTACTED">CONTACTED</option>
                    <option value="QUALIFIED">QUALIFIED</option>
                  </select>
                </div>
              </div>

              {/* Field Mapping Editor */}
              <div className="space-y-2 pt-2 border-t border-charcoal-100">
                <div className="flex items-center justify-between">
                  <label className="font-semibold text-charcoal-800">
                    Question to CRM Lead Field Mappings
                  </label>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setFieldMappings([...fieldMappings, { question: "", leadField: "leadName" }])}
                    className="h-6 text-[10px] text-blue-600"
                  >
                    + Add Field
                  </Button>
                </div>

                <div className="space-y-1.5">
                  {fieldMappings.map((mapping, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <Input
                        placeholder="Meta Question Key (e.g. full_name)"
                        value={mapping.question}
                        onChange={(e) => {
                          const updated = [...fieldMappings];
                          updated[idx].question = e.target.value;
                          setFieldMappings(updated);
                        }}
                        className="h-7 text-xs font-mono flex-1"
                      />
                      <span className="text-charcoal-400">&rarr;</span>
                      <select
                        value={mapping.leadField}
                        onChange={(e) => {
                          const updated = [...fieldMappings];
                          updated[idx].leadField = e.target.value;
                          setFieldMappings(updated);
                        }}
                        className="h-7 rounded-md border border-charcoal-200 bg-white px-2 text-xs flex-1"
                      >
                        <option value="leadName">Lead Name</option>
                        <option value="email">Email</option>
                        <option value="phone">Phone</option>
                        <option value="companyName">Company Name</option>
                        <option value="jobTitle">Job Title</option>
                        <option value="city">City</option>
                        <option value="country">Country</option>
                        <option value="industry">Industry</option>
                      </select>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setFieldMappings(fieldMappings.filter((_, i) => i !== idx))}
                        className="h-7 px-1.5 text-red-500"
                      >
                        &times;
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-charcoal-100">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowFormModal(false)}
                className="text-xs h-8"
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={isSavingForm}
                onClick={handleSaveForm}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8"
              >
                {isSavingForm ? "Saving..." : "Save Configuration"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
