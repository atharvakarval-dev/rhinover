"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Receipt,
  Server,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldCheck,
  Building2,
  Package,
  Layers,
  FileText,
  FileCheck,
  Eye,
  EyeOff,
  Sparkles,
  ArrowRight,
  Database,
  ArrowUpDown,
} from "lucide-react";
import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";

interface ErpnextSettings {
  id: number;
  organizationId: number;
  enabled: boolean;
  erpnextSiteUrl: string | null;
  apiKey: string | null;
  apiSecret: string | null;
  company: string | null;
  customerGroup: string;
  defaultPriceList: string;
  syncProducts: boolean;
  autoCreateCustomerOnWon: boolean;
  status: "CONNECTED" | "DISCONNECTED" | "ERROR";
  lastSyncAt: string | null;
  lastErrorMessage: string | null;
}

interface ERPNextCompany {
  name: string;
  company_name: string;
  default_currency?: string;
}

interface ErpnextSyncLog {
  id: number;
  direction: "OUTBOUND" | "INBOUND";
  entityType: "CUSTOMER" | "ITEM" | "QUOTATION" | "SALES_INVOICE";
  recordId: number | null;
  remoteDocname: string | null;
  status: "SUCCESS" | "FAILED" | "PENDING";
  payload: Record<string, any> | null;
  response: Record<string, any> | null;
  errorMessage: string | null;
  createdAt: string;
}

export default function ErpnextSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [syncingProducts, setSyncingProducts] = useState(false);
  const [showSecret, setShowSecret] = useState(false);

  // Settings State
  const [settings, setSettings] = useState<ErpnextSettings | null>(null);
  const [siteUrl, setSiteUrl] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [company, setCompany] = useState("");
  const [customerGroup, setCustomerGroup] = useState("Commercial");
  const [defaultPriceList, setDefaultPriceList] = useState("Standard Selling");
  const [syncProducts, setSyncProducts] = useState(false);
  const [autoCreateCustomerOnWon, setAutoCreateCustomerOnWon] = useState(true);

  // Live ERPNext Companies
  const [companies, setCompanies] = useState<ERPNextCompany[]>([]);
  const [logs, setLogs] = useState<ErpnextSyncLog[]>([]);
  const [connectedUser, setConnectedUser] = useState<string | null>(null);

  const fetchSettingsAndLogs = useCallback(async () => {
    setLoading(true);
    try {
      const [settingsRes, logsRes] = await Promise.all([
        api.get<ErpnextSettings>("erpnext/settings"),
        api.get<ErpnextSyncLog[]>("erpnext/logs?limit=25"),
      ]);

      const s = settingsRes.data;
      setSettings(s);
      setSiteUrl(s.erpnextSiteUrl || "");
      setApiKey(s.apiKey || "");
      setApiSecret(s.apiSecret || "");
      setCompany(s.company || "");
      setCustomerGroup(s.customerGroup || "Commercial");
      setDefaultPriceList(s.defaultPriceList || "Standard Selling");
      setSyncProducts(s.syncProducts || false);
      setAutoCreateCustomerOnWon(s.autoCreateCustomerOnWon ?? true);

      setLogs(logsRes.data || []);

      if (s.status === "CONNECTED" && s.erpnextSiteUrl && s.apiKey && s.apiSecret) {
        try {
          const compRes = await api.get<ERPNextCompany[]>("erpnext/companies");
          setCompanies(compRes.data || []);
        } catch {
          // non-blocking
        }
      }
    } catch {
      toast.error("Failed to load ERPNext integration settings");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettingsAndLogs();
  }, [fetchSettingsAndLogs]);

  const handleSaveSettings = async () => {
    if (!/^https?:\/\/[^\s/]+\.[^\s/]+/i.test(siteUrl.trim()) || !apiKey.trim() || !apiSecret.trim()) {
      toast.error("Enter a valid ERPNext site URL, API key and API secret.");
      return;
    }
    setSaving(true);
    try {
      const res = await api.patch<ErpnextSettings>("erpnext/settings", {
        enabled: Boolean(siteUrl && apiKey && apiSecret),
        erpnextSiteUrl: siteUrl.trim(),
        apiKey: apiKey.trim(),
        apiSecret: apiSecret.trim(),
        company: company.trim(),
        customerGroup: customerGroup.trim(),
        defaultPriceList: defaultPriceList.trim(),
        syncProducts,
        autoCreateCustomerOnWon,
      });
      setSettings(res.data);
      toast.success("ERPNext configuration saved successfully");
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Failed to save ERPNext configuration");
    } finally {
      setSaving(false);
    }
  };

  const handleTestConnection = async () => {
    setTesting(true);
    try {
      // Save changes first
      await api.patch<ErpnextSettings>("erpnext/settings", {
        erpnextSiteUrl: siteUrl.trim(),
        apiKey: apiKey.trim(),
        apiSecret: apiSecret.trim(),
        company: company.trim(),
      });

      const res = await api.post<{ success: boolean; user?: string; error?: string }>(
        "erpnext/test-connection"
      );

      if (res.data.success) {
        setConnectedUser(res.data.user || null);
        toast.success(`Connected to ERPNext as ${res.data.user || "Authorized User"}`);
        // Refresh companies list
        const compRes = await api.get<ERPNextCompany[]>("erpnext/companies");
        setCompanies(compRes.data || []);
      } else {
        toast.error(`Connection failed: ${res.data.error || "Unknown error"}`);
      }

      await fetchSettingsAndLogs();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Connection test failed");
    } finally {
      setTesting(false);
    }
  };

  const handleSyncProductsNow = async () => {
    setSyncingProducts(true);
    try {
      const res = await api.post<{
        synced: number;
        created: number;
        updated: number;
        items: Array<{ sku: string; name: string }>;
      }>("erpnext/sync/products");

      toast.success(
        `Synchronized ${res.data.synced} items from ERPNext (${res.data.created} created, ${res.data.updated} updated)`
      );
      await fetchSettingsAndLogs();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || "Product synchronization failed");
    } finally {
      setSyncingProducts(false);
    }
  };

  return (
    <div className="w-full max-w-5xl space-y-6 pb-12">
      {/* Customer.io Aesthetic Header */}
      <div className="pb-3 border-b border-charcoal-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-emerald-900/5 text-emerald-800 border border-emerald-700/20 mb-2">
            <Receipt className="size-3.5 text-emerald-700" />
            Financial & Invoicing Architecture
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
            ERPNext & Accounting REST Gateway
          </h1>
          <p className="text-sm text-spruce-600 mt-1 max-w-2xl font-normal leading-relaxed">
            Bi-directional synchronization with ERPNext Item masters, automated Customer ledger creation upon Won deals, and 1-click Quotation and Sales Invoicing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={fetchSettingsAndLogs}
            disabled={loading}
            className="h-8.5 px-3 text-xs border-charcoal-200 text-spruce-700 hover:bg-spruce-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            size="sm"
            onClick={handleSaveSettings}
            disabled={saving}
            className="h-8.5 px-3.5 text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-2xs"
          >
            {saving ? "Saving..." : "Save Configuration"}
          </Button>
        </div>
      </div>

      {/* Live Status Banner */}
      <div
        className={`p-4 rounded-[3px] border transition-all ${
          settings?.status === "CONNECTED"
            ? "bg-emerald-50/50 border-emerald-200/80 text-emerald-950"
            : settings?.status === "ERROR"
            ? "bg-rose-50/50 border-rose-200/80 text-rose-950"
            : "bg-charcoal-50/70 border-charcoal-200 text-spruce-800"
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-start sm:items-center gap-3">
            <div
              className={`w-9 h-9 rounded-[3px] flex items-center justify-center shrink-0 ${
                settings?.status === "CONNECTED"
                  ? "bg-emerald-600 text-white shadow-xs"
                  : settings?.status === "ERROR"
                  ? "bg-rose-600 text-white"
                  : "bg-spruce-200 text-spruce-700"
              }`}
            >
              {settings?.status === "CONNECTED" ? (
                <CheckCircle2 className="w-5 h-5" />
              ) : settings?.status === "ERROR" ? (
                <AlertCircle className="w-5 h-5" />
              ) : (
                <Server className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">
                  {settings?.status === "CONNECTED"
                    ? "ERPNext Gateway Online & Authenticated"
                    : settings?.status === "ERROR"
                    ? "Connection Authentication Error"
                    : "ERPNext Gateway Disconnected"}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold uppercase tracking-wider ${
                    settings?.status === "CONNECTED"
                      ? "bg-emerald-100 text-emerald-800 border border-emerald-300/60"
                      : settings?.status === "ERROR"
                      ? "bg-rose-100 text-rose-800 border border-rose-300/60"
                      : "bg-charcoal-100 text-spruce-700 border border-charcoal-300/60"
                  }`}
                >
                  {settings?.status || "DISCONNECTED"}
                </span>
              </div>
              <p className="text-xs text-spruce-600 mt-0.5">
                {settings?.status === "CONNECTED" ? (
                  <>
                    Connected to <span className="font-mono font-medium text-spruce-900">{settings?.erpnextSiteUrl}</span>
                    {connectedUser && (
                      <>
                        {" "}
                        as <span className="font-mono text-emerald-800 font-medium">{connectedUser}</span>
                      </>
                    )}
                    {settings?.lastSyncAt && (
                      <> • Last synced {new Date(settings.lastSyncAt).toLocaleString()}</>
                    )}
                  </>
                ) : settings?.status === "ERROR" ? (
                  <span className="text-rose-700 font-mono text-[11px]">{settings.lastErrorMessage}</span>
                ) : (
                  "Provide your ERPNext Site URL, API Key, and API Secret to establish live REST synchronization."
                )}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={handleTestConnection}
            disabled={testing || !siteUrl || !apiKey || !apiSecret}
            className="h-8 px-3 text-xs border-charcoal-200 bg-white hover:bg-spruce-50 shrink-0"
          >
            <ShieldCheck className={`w-3.5 h-3.5 mr-1.5 ${testing ? "animate-spin" : "text-emerald-700"}`} />
            {testing ? "Testing Ping..." : "Test Connection"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Connection Details */}
        <div className="lg:col-span-2 space-y-6">
          {/* Card 1: REST Credentials */}
          <div className="bg-white rounded-[3px] border border-charcoal-100 p-5 shadow-2xs space-y-4">
            <div className="flex items-center gap-2 pb-3 border-b border-charcoal-100">
              <Server className="w-4 h-4 text-emerald-700" />
              <h2 className="font-semibold text-sm text-spruce-900">ERPNext Site & Token Credentials</h2>
            </div>

            <div className="space-y-3.5">
              <div>
                <label className="block text-xs font-medium text-spruce-800 mb-1">
                  ERPNext Site URL <span className="text-rose-600">*</span>
                </label>
                <div className="relative">
                  <Input
                    value={siteUrl}
                    onChange={(e) => setSiteUrl(e.target.value)}
                    placeholder="https://erp.yourcompany.com"
                    className="h-9 text-xs font-mono pr-20"
                  />
                  {siteUrl && (
                    <a
                      href={siteUrl.startsWith("http") ? siteUrl : `https://${siteUrl}`}
                      target="_blank"
                      rel="noreferrer"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-spruce-500 hover:text-emerald-700 inline-flex items-center text-[11px]"
                    >
                      Open <ExternalLink className="w-3 h-3 ml-0.5" />
                    </a>
                  )}
                </div>
                <p className="text-[11px] text-spruce-500 mt-1">
                  The fully qualified domain of your Frappe / ERPNext instance.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-spruce-800 mb-1">
                    API Key <span className="text-rose-600">*</span>
                  </label>
                  <Input
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder="e.g. 9b740e34c9c642e"
                    className="h-9 text-xs font-mono"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-spruce-800 mb-1">
                    API Secret <span className="text-rose-600">*</span>
                  </label>
                  <div className="relative">
                    <Input
                      type={showSecret ? "text" : "password"}
                      value={apiSecret}
                      onChange={(e) => setApiSecret(e.target.value)}
                      placeholder="e.g. 8d39f7311b59003"
                      className="h-9 text-xs font-mono pr-8"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSecret(!showSecret)}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-spruce-400 hover:text-spruce-700"
                    >
                      {showSecret ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-medium text-spruce-800 mb-1">
                    Default Company
                  </label>
                  {companies.length > 0 ? (
                    <select
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full h-9 rounded-[3px] border border-charcoal-200 bg-white px-2.5 text-xs text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-600"
                    >
                      <option value="">-- Select ERP Company --</option>
                      {companies.map((c) => (
                        <option key={c.name} value={c.name}>
                          {c.company_name} ({c.default_currency || "USD"})
                        </option>
                      ))}
                    </select>
                  ) : (
                    <Input
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. My Organization Ltd"
                      className="h-9 text-xs"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-medium text-spruce-800 mb-1">
                    Customer Group
                  </label>
                  <Input
                    value={customerGroup}
                    onChange={(e) => setCustomerGroup(e.target.value)}
                    placeholder="Commercial"
                    className="h-9 text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-spruce-800 mb-1">
                    Default Price List
                  </label>
                  <Input
                    value={defaultPriceList}
                    onChange={(e) => setDefaultPriceList(e.target.value)}
                    placeholder="Standard Selling"
                    className="h-9 text-xs"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Card 2: Sync Engines */}
          <div className="bg-white rounded-[3px] border border-charcoal-100 p-5 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
              <div className="flex items-center gap-2">
                <ArrowUpDown className="w-4 h-4 text-emerald-700" />
                <h2 className="font-semibold text-sm text-spruce-900">Synchronization & Invoicing Engines</h2>
              </div>
              <span className="text-[10px] font-mono uppercase bg-emerald-50 text-emerald-800 px-2 py-0.5 rounded-[2px] font-semibold border border-emerald-200">
                Bi-Directional
              </span>
            </div>

            <div className="divide-y divide-charcoal-100">
              {/* Product Sync */}
              <div className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Package className="w-3.5 h-3.5 text-spruce-700" />
                    <span className="font-semibold text-xs text-spruce-900">ERPNext Item Master Sync</span>
                  </div>
                  <p className="text-[11px] text-spruce-600 leading-relaxed max-w-lg">
                    Automatically synchronize ERPNext items, SKUs, standard selling rates, and item groups into Rhinover&apos;s product catalog.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleSyncProductsNow}
                    disabled={syncingProducts || settings?.status !== "CONNECTED"}
                    className="h-7.5 px-2.5 text-[11px] border-charcoal-200 hover:bg-emerald-50 text-emerald-900"
                  >
                    <RefreshCw className={`w-3 h-3 mr-1 ${syncingProducts ? "animate-spin" : ""}`} />
                    {syncingProducts ? "Syncing..." : "Sync Items Now"}
                  </Button>
                  <Switch checked={syncProducts} onCheckedChange={setSyncProducts} />
                </div>
              </div>

              {/* Won Deal Customer Export */}
              <div className="py-3 flex items-start justify-between gap-4">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <Building2 className="w-3.5 h-3.5 text-spruce-700" />
                    <span className="font-semibold text-xs text-spruce-900">Auto-Create Customer on Won Deals</span>
                  </div>
                  <p className="text-[11px] text-spruce-600 leading-relaxed max-w-lg">
                    When an opportunity transitions to the Closed Won stage, immediately register or verify the customer record in ERPNext with linked tax IDs.
                  </p>
                </div>
                <Switch checked={autoCreateCustomerOnWon} onCheckedChange={setAutoCreateCustomerOnWon} />
              </div>

              {/* Quotations & Invoicing Overview */}
              <div className="pt-3 space-y-2">
                <div className="flex items-center gap-2">
                  <FileCheck className="w-3.5 h-3.5 text-spruce-700" />
                  <span className="font-semibold text-xs text-spruce-900">1-Click Deal Quotation & Sales Invoicing</span>
                </div>
                <p className="text-[11px] text-spruce-600 leading-relaxed">
                  Sales reps can push Deal line items into official ERPNext Quotations or finalize Sales Invoices directly from any Deal detail view with direct hyperlinks back to your ERPNext instance.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Reference & Webhooks */}
        <div className="space-y-6">
          {/* Card: ERPNext Setup Instructions */}
          <div className="bg-white rounded-[3px] border border-charcoal-100 p-4 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 pb-2 border-b border-charcoal-100">
              <Sparkles className="w-4 h-4 text-emerald-700" />
              <h3 className="font-semibold text-xs text-spruce-900">How to generate API keys</h3>
            </div>
            <ol className="text-[11px] text-spruce-600 space-y-2 list-decimal list-inside leading-relaxed">
              <li>Log in to your ERPNext site as an Administrator.</li>
              <li>Open your User profile (e.g., <span className="font-mono bg-charcoal-100 px-1 py-0.5 rounded">Administrator</span>).</li>
              <li>Scroll down to the <span className="font-semibold text-spruce-800">API Access</span> section.</li>
              <li>Click <span className="font-semibold text-emerald-800">Generate Keys</span>.</li>
              <li>Copy the generated <span className="font-mono font-medium">API Key</span> and <span className="font-mono font-medium">API Secret</span> here.</li>
            </ol>
          </div>

          {/* Card: Inbound Webhook URL */}
          <div className="bg-white rounded-[3px] border border-charcoal-100 p-4 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-2 pb-2 border-b border-charcoal-100">
              <Database className="w-4 h-4 text-emerald-700" />
              <h3 className="font-semibold text-xs text-spruce-900">ERPNext Inbound Webhook</h3>
            </div>
            <p className="text-[11px] text-spruce-600 leading-relaxed">
              Add a Webhook DocType in ERPNext pointing to this endpoint to receive automated payment & stock event updates:
            </p>
            <div className="bg-charcoal-50 p-2.5 rounded-[2px] border border-charcoal-200">
              <span className="font-mono text-[10px] text-spruce-800 break-all select-all">
                {typeof window !== "undefined" ? window.location.origin : "https://rhinover.com"}
                /api/erpnext/webhook
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Section: Audit & Sync Logs */}
      <div className="bg-white rounded-[3px] border border-charcoal-100 shadow-2xs overflow-hidden">
        <div className="px-5 py-3.5 border-b border-charcoal-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="w-4 h-4 text-emerald-700" />
            <h2 className="font-semibold text-sm text-spruce-900">ERPNext Synchronization & Audit History</h2>
          </div>
          <span className="text-xs text-spruce-500 font-mono">Last 25 Events</span>
        </div>

        {logs.length === 0 ? (
          <div className="p-8 text-center text-spruce-500 text-xs">
            No synchronization events recorded yet. Once you test connection, sync items, or export a deal, logs will display here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-charcoal-50/60 border-b border-charcoal-100 text-[11px] uppercase font-semibold text-spruce-600">
                <tr>
                  <th className="py-2.5 px-4">Timestamp</th>
                  <th className="py-2.5 px-4">Direction</th>
                  <th className="py-2.5 px-4">Entity Type</th>
                  <th className="py-2.5 px-4">Remote Docname</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-100 font-normal">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-spruce-50/40">
                    <td className="py-2.5 px-4 font-mono text-[11px] text-spruce-600 whitespace-nowrap">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-1.5 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold ${
                          log.direction === "OUTBOUND"
                            ? "bg-blue-50 text-blue-700 border border-blue-200"
                            : "bg-purple-50 text-purple-700 border border-purple-200"
                        }`}
                      >
                        {log.direction}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 font-medium text-spruce-900">
                      {log.entityType}
                    </td>
                    <td className="py-2.5 px-4 font-mono text-xs text-emerald-800">
                      {log.remoteDocname ? (
                        settings?.erpnextSiteUrl ? (
                          <a
                            href={`${settings.erpnextSiteUrl.replace(/\/+$/, "")}/app/${(log.entityType || '').toLowerCase().replace("_", "-")}/${encodeURIComponent(
                              log.remoteDocname
                            )}`}
                            target="_blank"
                            rel="noreferrer"
                            className="hover:underline inline-flex items-center gap-1"
                          >
                            {log.remoteDocname}
                            <ExternalLink className="w-3 h-3 text-emerald-600" />
                          </a>
                        ) : (
                          log.remoteDocname
                        )
                      ) : (
                        <span className="text-spruce-400">—</span>
                      )}
                    </td>
                    <td className="py-2.5 px-4">
                      <span
                        className={`px-2 py-0.5 rounded-[2px] text-[10px] font-mono font-semibold ${
                          log.status === "SUCCESS"
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : log.status === "FAILED"
                            ? "bg-rose-50 text-rose-700 border border-rose-200"
                            : "bg-charcoal-100 text-spruce-700"
                        }`}
                      >
                        {log.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-spruce-600 text-[11px] max-w-xs truncate">
                      {log.errorMessage ? (
                        <span className="text-rose-600 font-mono">{log.errorMessage}</span>
                      ) : log.response ? (
                        <span className="font-mono text-spruce-500">
                          {JSON.stringify(log.response).slice(0, 50)}...
                        </span>
                      ) : (
                        <span className="text-spruce-400">—</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
