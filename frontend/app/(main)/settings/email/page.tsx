import { ConnectedEmailAccountsCard } from "@/components/emails/connected-email-accounts-card";
import { Mail } from "lucide-react";

export default function EmailSettingsPage() {
  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="pb-3 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
          <Mail className="w-3.5 h-3.5 text-spruce-700" />
          Outbound & Reply Synchronization
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
          Email Inboxes & Senders
        </h1>
        <p className="text-sm text-spruce-600 mt-1.5 max-w-xl font-normal leading-relaxed">
          Manage your connected sales email accounts. Link Google Workspace, Microsoft 365, or private SMTP servers to send campaigns and automatically sync client threads.
        </p>
      </div>

      <ConnectedEmailAccountsCard />
    </div>
  );
}
