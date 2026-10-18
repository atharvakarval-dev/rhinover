"use client";

import React, { useState } from "react";
import {
  Mail,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Server,
  Sparkles,
  ChevronDown,
  ChevronUp,
  Zap,
  Lock,
  ArrowRight,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { useEmailAccountsApi } from "@/hooks/http-api/emails/useEmailAccountsApi";
import { toast } from "sonner";

export const ConnectedEmailAccountsCard: React.FC = () => {
  const {
    accounts,
    isLoading,
    isRefetching,
    refetch,
    connectOAuth,
    registerSmtp,
    isRegisteringSmtp,
    testConnection,
    isTesting,
    testingAccountId,
    disconnectAccount,
    isDisconnecting,
    disconnectingAccountId,
    detectEmailProvider,
  } = useEmailAccountsApi();

  // State for SMTP modal/accordion
  const [showSmtpForm, setShowSmtpForm] = useState(false);
  const [useSameCredentials, setUseSameCredentials] = useState(true);
  const [smtpForm, setSmtpForm] = useState({
    email: "",
    password: "",
    smtpHost: "",
    smtpPort: 587,
    smtpUsername: "",
    smtpPassword: "",
    imapHost: "",
    imapPort: 993,
    imapUsername: "",
    imapPassword: "",
    trustInvalidCertificate: false,
  });

  // State for email auto-detect input
  const [detectEmail, setDetectEmail] = useState("");
  const [isDetecting, setIsDetecting] = useState(false);

  const handleDetect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!detectEmail.includes("@") || !detectEmail.includes(".")) {
      toast.error("Please enter a valid work email address.");
      return;
    }

    try {
      setIsDetecting(true);
      const res = await detectEmailProvider(detectEmail);
      if (res.authUrl) {
        toast.info(`Provider detected as ${res.provider.toUpperCase()}. Opening OAuth authorization...`);
        window.location.href = res.authUrl;
      } else {
        toast.info("Custom domain detected. Configure your SMTP / IMAP parameters below.");
        setSmtpForm((prev) => ({
          ...prev,
          email: detectEmail,
          smtpUsername: detectEmail,
          imapUsername: detectEmail,
        }));
        setShowSmtpForm(true);
      }
    } catch {
      toast.error("Could not resolve email MX records. You can connect manually below.");
      setSmtpForm((prev) => ({
        ...prev,
        email: detectEmail,
        smtpUsername: detectEmail,
        imapUsername: detectEmail,
      }));
      setShowSmtpForm(true);
    } finally {
      setIsDetecting(false);
    }
  };

  const handleSmtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!smtpForm.email || !smtpForm.smtpHost) {
      toast.error("Please fill in the required email and SMTP host.");
      return;
    }

    try {
      await registerSmtp({
        email: smtpForm.email,
        password: smtpForm.password,
        useSameCredentials,
        smtp: {
          host: smtpForm.smtpHost,
          port: Number(smtpForm.smtpPort) || 587,
          username: useSameCredentials ? smtpForm.email : smtpForm.smtpUsername || smtpForm.email,
          password: useSameCredentials ? smtpForm.password : smtpForm.smtpPassword || smtpForm.password,
        },
        imap: smtpForm.imapHost
          ? {
              host: smtpForm.imapHost,
              port: Number(smtpForm.imapPort) || 993,
              username: useSameCredentials ? smtpForm.email : smtpForm.imapUsername || smtpForm.email,
              password: useSameCredentials ? smtpForm.password : smtpForm.imapPassword || smtpForm.password,
            }
          : undefined,
        trustInvalidCertificate: smtpForm.trustInvalidCertificate,
      });

      setShowSmtpForm(false);
      setSmtpForm({
        email: "",
        password: "",
        smtpHost: "",
        smtpPort: 587,
        smtpUsername: "",
        smtpPassword: "",
        imapHost: "",
        imapPort: 993,
        imapUsername: "",
        imapPassword: "",
        trustInvalidCertificate: false,
      });
    } catch {
      // Error is handled in the mutation onError hook
    }
  };

  const renderProviderIcon = (provider: string) => {
    const p = provider.toLowerCase();
    if (p.includes("gmail") || p.includes("google")) {
      return (
        <div className="size-8 rounded-lg bg-white border border-charcoal-100 flex items-center justify-center shrink-0 shadow-2xs">
          <svg className="size-4" viewBox="0 0 24 24">
            <path
              fill="#4285F4"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="#34A853"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="#FBBC05"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
            />
            <path
              fill="#EA4335"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
            />
          </svg>
        </div>
      );
    }

    if (p.includes("outlook") || p.includes("microsoft")) {
      return (
        <div className="size-8 rounded-lg bg-[#0078D4] flex items-center justify-center shrink-0 shadow-2xs">
          <svg className="size-4 fill-white" viewBox="0 0 24 24">
            <path d="M21.53 4.31l-7.75-2.2A1.1 1.1 0 0 0 12.5 3v18a1.1 1.1 0 0 0 1.28.89l7.75-2.2a1.11 1.11 0 0 0 .77-1.07V5.38a1.11 1.11 0 0 0-.77-1.07zM11.5 4H3a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8.5V4z" />
          </svg>
        </div>
      );
    }

    return (
      <div className="size-8 rounded-lg bg-spruce-900/10 border border-spruce-900/20 flex items-center justify-center shrink-0">
        <Server className="size-4 text-spruce-800" />
      </div>
    );
  };

  const getProviderLabel = (provider: string) => {
    const p = provider.toLowerCase();
    if (p.includes("gmail") || p.includes("google")) return "Google Workspace";
    if (p.includes("outlook") || p.includes("microsoft")) return "Microsoft 365";
    return "Custom SMTP / IMAP";
  };

  return (
    <div className="bg-pure-white rounded-[2px] border border-charcoal-100 shadow-2xs overflow-hidden">
      {/* Header Banner */}
      <div className="p-6 border-b border-charcoal-100 bg-gradient-to-r from-[#faf8f2] to-pure-white">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-[11px] font-semibold bg-verdant-300/30 text-spruce-900 border border-verdant-300/50 mb-2">
              <Sparkles className="size-3 text-spruce-800" />
              Direct Outbound & Reply Synchronization
            </div>
            <h2 className="text-xl font-semibold tracking-tight text-spruce-900">
              Connected Email Inboxes
            </h2>
            <p className="text-xs text-spruce-600 mt-1 max-w-2xl font-normal leading-relaxed">
              Connect Google Workspace, Microsoft 365, or private SMTP/IMAP accounts so Barney and your team can send personalized outbound campaigns, track responses, and log all deal touchpoints automatically.
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => refetch()}
            disabled={isLoading || isRefetching}
            className="text-xs h-8 px-3 border-charcoal-100 text-spruce-700 hover:bg-[#f6f2e8] shrink-0 self-start sm:self-auto"
          >
            <RefreshCw className={`size-3 mr-1.5 ${isRefetching ? "animate-spin" : ""}`} />
            Refresh Inboxes
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        {/* Connected Accounts Section */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-spruce-700">
              Active Connected Inboxes ({accounts.length})
            </h3>
            {accounts.length > 0 && (
              <span className="text-[11px] text-emerald-700 font-medium flex items-center gap-1">
                <span className="size-2 rounded-full bg-emerald-500 animate-pulse" />
                Live Sync Enabled
              </span>
            )}
          </div>

          {isLoading ? (
            <div className="p-8 border border-charcoal-100/60 rounded flex items-center justify-center">
              <Spinner variant="center" />
            </div>
          ) : accounts.length === 0 ? (
            <div className="p-6 rounded border border-dashed border-charcoal-100 bg-[#fbf9f4] text-center space-y-2">
              <div className="size-10 rounded-full bg-spruce-900/5 flex items-center justify-center mx-auto text-spruce-700">
                <Mail className="size-5" />
              </div>
              <p className="text-sm font-medium text-spruce-900">No Email Inboxes Connected Yet</p>
              <p className="text-xs text-spruce-600 max-w-md mx-auto">
                Connect your business email account below to start sending outbound sales campaigns and receiving customer replies directly in Rhinover.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-charcoal-100 border border-charcoal-100 rounded overflow-hidden">
              {accounts.map((acc) => {
                const isTestingThis = isTesting && testingAccountId === acc.id;
                const isDeletingThis = isDisconnecting && disconnectingAccountId === acc.id;

                return (
                  <div
                    key={acc.id}
                    className="p-4 bg-pure-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#fcfaf5] transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      {renderProviderIcon(acc.provider)}
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-spruce-900 font-mono">
                            {acc.email}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-emerald-50 text-emerald-800 border border-emerald-200">
                            <span className="size-1.5 rounded-full bg-emerald-500 mr-1" />
                            Connected & Synced
                          </span>
                        </div>
                        <div className="text-xs text-spruce-500 mt-0.5 flex items-center gap-2">
                          <span>{getProviderLabel(acc.provider)}</span>
                          {acc.name && <span>• {acc.name}</span>}
                          {acc.createdAt && (
                            <span>• Connected {new Date(acc.createdAt).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => testConnection(acc.id)}
                        disabled={isTestingThis || isDeletingThis}
                        className="text-xs h-8 px-2.5 border-charcoal-100 text-spruce-700 hover:bg-[#f6f2e8]"
                      >
                        <RefreshCw className={`size-3 mr-1 ${isTestingThis ? "animate-spin" : ""}`} />
                        {isTestingThis ? "Testing..." : "Test Connection"}
                      </Button>

                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          if (
                            window.confirm(
                              `Are you sure you want to disconnect ${acc.email}? Outbound campaigns using this inbox will be paused.`
                            )
                          ) {
                            disconnectAccount(acc.id);
                          }
                        }}
                        disabled={isTestingThis || isDeletingThis}
                        className="text-xs h-8 px-2.5 border-red-200 text-red-600 hover:bg-red-50 hover:border-red-300"
                      >
                        <Trash2 className="size-3 mr-1" />
                        {isDeletingThis ? "Removing..." : "Disconnect"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* 1-Click Connection Action Grid */}
        <div className="pt-4 border-t border-charcoal-100 space-y-4">
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-spruce-700 mb-1">
              Add New Email Inbox
            </h3>
            <p className="text-xs text-spruce-600">
              Select your email service provider to link your inbox with 1-click OAuth authentication.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {/* Google Workspace */}
            <button
              type="button"
              onClick={() => connectOAuth("google")}
              className="group p-4 rounded border border-charcoal-100 bg-[#fffdfa] hover:bg-pure-white hover:border-emerald-300 hover:shadow-xs transition-all text-left flex flex-col justify-between"
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className="size-9 rounded-lg bg-white border border-charcoal-100 flex items-center justify-center shadow-2xs">
                  <svg className="size-5" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                </div>
                <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                  Recommended
                </span>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-spruce-900 group-hover:text-emerald-800 transition-colors">
                  Google Workspace
                </h4>
                <p className="text-[11.5px] text-spruce-600 mt-1 leading-snug">
                  Gmail & Google Workspace business accounts with instant OAuth consent.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-charcoal-100/50 flex items-center justify-between text-xs font-medium text-spruce-800 group-hover:text-emerald-700">
                <span>Connect Google</span>
                <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            {/* Microsoft 365 / Outlook */}
            <button
              type="button"
              onClick={() => connectOAuth("microsoft")}
              className="group p-4 rounded border border-charcoal-100 bg-[#fffdfa] hover:bg-pure-white hover:border-blue-300 hover:shadow-xs transition-all text-left flex flex-col justify-between"
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className="size-9 rounded-lg bg-[#0078D4] flex items-center justify-center shadow-2xs">
                  <svg className="size-5 fill-white" viewBox="0 0 24 24">
                    <path d="M21.53 4.31l-7.75-2.2A1.1 1.1 0 0 0 12.5 3v18a1.1 1.1 0 0 0 1.28.89l7.75-2.2a1.11 1.11 0 0 0 .77-1.07V5.38a1.11 1.11 0 0 0-.77-1.07zM11.5 4H3a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h8.5V4z" />
                  </svg>
                </div>
                <span className="text-[11px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  Microsoft OAuth
                </span>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-spruce-900 group-hover:text-blue-800 transition-colors">
                  Microsoft 365
                </h4>
                <p className="text-[11.5px] text-spruce-600 mt-1 leading-snug">
                  Office 365, Outlook, and Azure AD hosted enterprise mailboxes.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-charcoal-100/50 flex items-center justify-between text-xs font-medium text-spruce-800 group-hover:text-blue-700">
                <span>Connect Outlook</span>
                <ArrowRight className="size-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>

            {/* Custom SMTP / IMAP */}
            <button
              type="button"
              onClick={() => setShowSmtpForm(!showSmtpForm)}
              className="group p-4 rounded border border-charcoal-100 bg-[#fffdfa] hover:bg-pure-white hover:border-spruce-400 hover:shadow-xs transition-all text-left flex flex-col justify-between"
            >
              <div className="flex items-center justify-between w-full mb-3">
                <div className="size-9 rounded-lg bg-spruce-900/10 border border-spruce-900/20 flex items-center justify-center">
                  <Server className="size-5 text-spruce-800" />
                </div>
                <span className="text-[11px] font-semibold text-spruce-700 bg-spruce-900/5 px-2 py-0.5 rounded border border-spruce-700/20">
                  Any Server
                </span>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-spruce-900 group-hover:text-spruce-800 transition-colors">
                  Custom SMTP / IMAP
                </h4>
                <p className="text-[11.5px] text-spruce-600 mt-1 leading-snug">
                  Zoho, Amazon SES, SendGrid, Mailgun, or self-hosted mail servers.
                </p>
              </div>
              <div className="pt-3 mt-3 border-t border-charcoal-100/50 flex items-center justify-between text-xs font-medium text-spruce-800">
                <span>Configure Server</span>
                {showSmtpForm ? <ChevronUp className="size-3.5" /> : <ChevronDown className="size-3.5" />}
              </div>
            </button>
          </div>

          {/* Quick Domain Auto-Detector */}
          <div className="p-4 rounded border border-charcoal-100 bg-[#f9f7f1] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-xs font-semibold text-spruce-900 flex items-center gap-1.5">
                <Globe className="size-3.5 text-spruce-700" />
                Auto-Detect by Work Email
              </span>
              <p className="text-[11.5px] text-spruce-600">
                Enter your business email address and Rhinover will automatically configure the appropriate provider.
              </p>
            </div>

            <form onSubmit={handleDetect} className="flex items-center gap-2 w-full sm:w-auto">
              <Input
                type="email"
                placeholder="name@company.com"
                value={detectEmail}
                onChange={(e) => setDetectEmail(e.target.value)}
                className="h-8 text-xs bg-pure-white w-full sm:w-60"
              />
              <Button
                size="sm"
                type="submit"
                disabled={isDetecting || !detectEmail}
                className="h-8 px-3 text-xs bg-spruce-900 text-white hover:bg-spruce-800 shrink-0"
              >
                {isDetecting ? <Spinner className="size-3.5" /> : "Auto-Connect"}
              </Button>
            </form>
          </div>

          {/* Collapsible SMTP / IMAP Configuration Form */}
          {showSmtpForm && (
            <form
              onSubmit={handleSmtpSubmit}
              className="p-5 rounded border border-spruce-800/20 bg-spruce-900/5 space-y-4 animate-in fade-in slide-in-from-top-2 duration-200"
            >
              <div className="flex items-center justify-between pb-3 border-b border-spruce-900/10">
                <div>
                  <h4 className="text-sm font-semibold text-spruce-900">
                    Custom SMTP / IMAP Server Credentials
                  </h4>
                  <p className="text-xs text-spruce-600">
                    Credentials are encrypted with AES-256 before storage.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowSmtpForm(false)}
                  className="text-xs text-spruce-600 hover:text-spruce-900 font-medium"
                >
                  Cancel
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-spruce-800">Email Address *</label>
                  <Input
                    type="email"
                    required
                    placeholder="sales@company.com"
                    value={smtpForm.email}
                    onChange={(e) => setSmtpForm({ ...smtpForm, email: e.target.value })}
                    className="h-9 text-xs bg-pure-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-spruce-800">
                    Password or App Password *
                  </label>
                  <Input
                    type="password"
                    required
                    placeholder="••••••••••••"
                    value={smtpForm.password}
                    onChange={(e) => setSmtpForm({ ...smtpForm, password: e.target.value })}
                    className="h-9 text-xs bg-pure-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-spruce-800">SMTP Host (Outbound) *</label>
                  <Input
                    required
                    placeholder="smtp.example.com"
                    value={smtpForm.smtpHost}
                    onChange={(e) => setSmtpForm({ ...smtpForm, smtpHost: e.target.value })}
                    className="h-9 text-xs bg-pure-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-spruce-800">SMTP Port (Default: 587 or 465)</label>
                  <Input
                    type="number"
                    placeholder="587"
                    value={smtpForm.smtpPort}
                    onChange={(e) => setSmtpForm({ ...smtpForm, smtpPort: Number(e.target.value) })}
                    className="h-9 text-xs bg-pure-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-spruce-800">IMAP Host (Inbound Sync)</label>
                  <Input
                    placeholder="imap.example.com"
                    value={smtpForm.imapHost}
                    onChange={(e) => setSmtpForm({ ...smtpForm, imapHost: e.target.value })}
                    className="h-9 text-xs bg-pure-white"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-spruce-800">IMAP Port (Default: 993)</label>
                  <Input
                    type="number"
                    placeholder="993"
                    value={smtpForm.imapPort}
                    onChange={(e) => setSmtpForm({ ...smtpForm, imapPort: Number(e.target.value) })}
                    className="h-9 text-xs bg-pure-white"
                  />
                </div>
              </div>

              <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <label className="inline-flex items-center gap-2 text-xs text-spruce-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={smtpForm.trustInvalidCertificate}
                    onChange={(e) =>
                      setSmtpForm({ ...smtpForm, trustInvalidCertificate: e.target.checked })
                    }
                    className="rounded border-charcoal-200"
                  />
                  <span>Trust self-signed or internal SSL certificates</span>
                </label>

                <Button
                  type="submit"
                  disabled={isRegisteringSmtp}
                  className="bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium text-xs h-9 px-5 rounded"
                >
                  {isRegisteringSmtp ? (
                    <>
                      <Spinner className="size-3.5 mr-1.5" />
                      Verifying Connection...
                    </>
                  ) : (
                    "Verify & Save SMTP Account"
                  )}
                </Button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
