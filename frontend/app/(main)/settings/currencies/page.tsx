import { Metadata } from "next";
import { CurrencySettings } from "@/components/currency/currency-settings";

export const metadata: Metadata = {
  title: "Currency & Exchange Rates | Rhinover CRM",
  description: "Configure multi-currency conversion, reporting currency, and exchange rate feeds.",
};

export default function CurrencySettingsPage() {
  return (
    <div className="p-6 max-w-7xl mx-auto">
      <CurrencySettings />
    </div>
  );
}
