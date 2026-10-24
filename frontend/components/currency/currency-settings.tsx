"use client";

import React, { useState } from "react";
import {
  Coins,
  RefreshCw,
  Plus,
  Trash2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  CheckCircle2,
  ShieldAlert,
} from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useCurrencySettingsQuery,
  useSetReportingCurrencyMutation,
  useSetManualRateMutation,
  useRemoveManualRateMutation,
  useRefreshRatesMutation,
} from "@/hooks/http-api/currency/useCurrencySettingsApi";

export const CurrencySettings: React.FC = () => {
  const { data: settings, isLoading, isError } = useCurrencySettingsQuery();
  const setReportingMutation = useSetReportingCurrencyMutation();
  const setManualMutation = useSetManualRateMutation();
  const removeManualMutation = useRemoveManualRateMutation();
  const refreshRatesMutation = useRefreshRatesMutation();

  const [draftCurrency, setDraftCurrency] = useState("");
  const [draftRate, setDraftRate] = useState("");

  if (isLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner variant="center" />
      </div>
    );
  }

  if (isError || !settings) {
    return (
      <div className="p-6 bg-rose-50 border border-rose-200 rounded text-rose-800">
        <p className="font-semibold">Failed to load currency configuration.</p>
        <p className="text-xs mt-1">Please check your network connection and reload.</p>
      </div>
    );
  }

  const handleSaveManualRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draftCurrency || !draftRate) return;
    const numericRate = parseFloat(draftRate);
    if (isNaN(numericRate) || numericRate <= 0) return;

    setManualMutation.mutate(
      { code: draftCurrency, rate: numericRate },
      {
        onSuccess: () => {
          setDraftCurrency("");
          setDraftRate("");
        },
      },
    );
  };

  const reportingMeta = settings.catalog.find(
    (c) => c.code === settings.reportingCurrency,
  );

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Coins className="size-5 text-spruce-700" />
            <h2 className="text-xl font-medium tracking-tight text-spruce-950 font-display">
              Currency & Exchange Rates
            </h2>
          </div>
          <p className="text-xs text-spruce-600 mt-1 max-w-xl">
            Configure your organization's primary reporting currency and manage automated exchange
            rates. All pipelines, deal rollups, and revenue forecasts convert dynamically into this currency.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refreshRatesMutation.mutate()}
            disabled={refreshRatesMutation.isPending}
            className="flex items-center gap-1.5 h-8 text-xs cursor-pointer active:scale-95 transition-all"
          >
            <RefreshCw
              className={`size-3.5 ${
                refreshRatesMutation.isPending ? "animate-spin text-spruce-700" : "text-spruce-600"
              }`}
            />
            {refreshRatesMutation.isPending ? "Refreshing..." : "Refresh Feed"}
          </Button>
        </div>
      </div>

      {/* Reporting Currency Selection Card */}
      <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-charcoal-100">
          <div>
            <div className="text-[11px] font-medium tracking-wide uppercase text-spruce-600 mb-1">
              Organization Base Currency
            </div>
            <div className="flex items-center gap-3">
              <span className="text-2xl font-semibold text-spruce-950 font-display">
                {settings.reportingCurrency}
              </span>
              <span className="text-xs text-spruce-600 font-medium bg-charcoal-mist px-2.5 py-0.5 rounded-[2px]">
                {reportingMeta?.name || "Global Base"} ({reportingMeta?.symbol || "$"})
              </span>
            </div>
            <p className="text-xs text-spruce-500 mt-1">
              {settings.refreshedAt
                ? `Exchange rates synced ${formatDistanceToNow(new Date(settings.refreshedAt), { addSuffix: true })}`
                : "Rates have not yet been synced from live feed"}
            </p>
          </div>

          <div className="flex items-center gap-3">
            <label htmlFor="reporting-select" className="text-xs font-medium text-spruce-700">
              Change Reporting Currency:
            </label>
            <select
              id="reporting-select"
              value={settings.reportingCurrency}
              onChange={(e) => setReportingMutation.mutate(e.target.value)}
              disabled={setReportingMutation.isPending}
              className="text-xs bg-pure-white border border-charcoal-200 rounded-[3px] px-3 py-1.5 font-medium text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer"
            >
              {settings.catalog.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Warning Alert when unconverted deals exist */}
        {settings.unconverted.count > 0 && (
          <div className="mt-4 p-4 rounded-[2px] bg-amber-50/80 border border-amber-200/90 flex items-start gap-3">
            <AlertTriangle className="size-4 text-amber-600 shrink-0 mt-0.5" />
            <div className="text-xs text-amber-900">
              <span className="font-semibold">
                {settings.unconverted.count} deals currently unconverted
              </span>{" "}
              denominated in:{" "}
              <span className="font-mono font-medium">
                {settings.unconverted.currencies.join(", ")}
              </span>
              . Provide manual rates below or sync from live market feed to incorporate them into reporting metrics.
            </div>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Rates Table (2 Cols) */}
        <div className="lg:col-span-2 bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
          <div className="flex items-center justify-between pb-4 border-b border-charcoal-100 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-spruce-950 font-display">
                Active Conversion Rates
              </h3>
              <p className="text-xs text-spruce-500">
                Units of {settings.reportingCurrency} bought by 1 unit of foreign currency (1 Quote = X {settings.reportingCurrency})
              </p>
            </div>
            <span className="text-xs font-mono font-medium text-spruce-600 bg-charcoal-mist px-2 py-0.5 rounded-[2px]">
              {settings.rates.length} tracked
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-charcoal-100 text-spruce-500">
                  <th className="pb-2 font-medium">Currency</th>
                  <th className="pb-2 font-medium">Conversion Rate</th>
                  <th className="pb-2 font-medium">Source</th>
                  <th className="pb-2 font-medium">Synced</th>
                  <th className="pb-2 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-charcoal-50">
                {settings.rates.map((rate) => (
                  <tr key={rate.currency} className="hover:bg-charcoal-mist/40 transition-colors">
                    <td className="py-2.5 font-medium text-spruce-900">
                      <div className="flex items-center gap-1.5">
                        <span className="font-semibold font-mono">{rate.currency}</span>
                        <span className="text-[11px] text-spruce-500">({rate.name})</span>
                      </div>
                    </td>
                    <td className="py-2.5 font-mono text-spruce-900 font-medium">
                      1 {rate.currency} = {rate.rate} {settings.reportingCurrency}
                    </td>
                    <td className="py-2.5">
                      {rate.source === "MANUAL" ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-[2px]">
                          Manual Override
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-medium bg-charcoal-mist text-spruce-700 border border-charcoal-200 rounded-[2px]">
                          Feed ({rate.provider || "Market"})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 text-spruce-500 text-[11px]">
                      {formatDistanceToNow(new Date(rate.asOf), { addSuffix: true })}
                    </td>
                    <td className="py-2.5 text-right">
                      {rate.source === "MANUAL" && (
                        <button
                          type="button"
                          onClick={() => removeManualMutation.mutate(rate.currency)}
                          disabled={removeManualMutation.isPending}
                          className="text-rose-600 hover:text-rose-800 text-[11px] font-medium cursor-pointer"
                        >
                          Reset to Feed
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Col: Set Manual Rate & Currency Usage */}
        <div className="space-y-6">
          {/* Manual Rate Override Form */}
          <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
            <h3 className="text-sm font-semibold text-spruce-950 font-display mb-1">
              Add Manual Rate Override
            </h3>
            <p className="text-xs text-spruce-500 mb-4">
              Override market exchange rate with an agreed internal contract rate.
            </p>

            <form onSubmit={handleSaveManualRate} className="space-y-3">
              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Currency
                </label>
                <select
                  value={draftCurrency}
                  onChange={(e) => setDraftCurrency(e.target.value)}
                  className="w-full text-xs bg-pure-white border border-charcoal-200 rounded-[2px] px-2.5 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="">Select currency...</option>
                  {settings.catalog
                    .filter((c) => c.code !== settings.reportingCurrency)
                    .map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.code} — {c.name}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-spruce-700 mb-1">
                  Rate in {settings.reportingCurrency} (1 unit = ? {settings.reportingCurrency})
                </label>
                <input
                  type="number"
                  step="0.000001"
                  min="0.000001"
                  placeholder="e.g. 1.085"
                  value={draftRate}
                  onChange={(e) => setDraftRate(e.target.value)}
                  className="w-full text-xs bg-pure-white border border-charcoal-200 rounded-[2px] px-2.5 py-1.5 text-spruce-900 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>

              <Button
                type="submit"
                disabled={!draftCurrency || !draftRate || setManualMutation.isPending}
                className="w-full text-xs h-8 bg-emerald-700 hover:bg-emerald-800 text-white font-medium cursor-pointer"
              >
                {setManualMutation.isPending ? "Saving..." : "Save Manual Rate"}
              </Button>
            </form>
          </div>

          {/* Currency Usage Breakdown */}
          <div className="bg-pure-white p-6 rounded-[2px] border border-charcoal-100">
            <h3 className="text-sm font-semibold text-spruce-950 font-display mb-1">
              Active Deal Currencies
            </h3>
            <p className="text-xs text-spruce-500 mb-4">
              Currencies denominated in current deals and their convertibility.
            </p>

            <div className="space-y-2">
              {settings.inUse.length === 0 ? (
                <p className="text-xs text-spruce-400 italic">No deals recorded yet.</p>
              ) : (
                settings.inUse.map((usage) => (
                  <div
                    key={usage.currency}
                    className="flex items-center justify-between p-2 rounded-[2px] bg-charcoal-mist/40 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-spruce-900">{usage.currency}</span>
                      <span className="text-[11px] text-spruce-500 ml-1.5">{usage.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-spruce-600 font-medium">{usage.deals} deals</span>
                      {usage.convertible ? (
                        <CheckCircle2 className="size-3.5 text-emerald-600" />
                      ) : (
                        <ShieldAlert className="size-3.5 text-rose-600" />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
