import { Metadata } from "next";
import { AdminPanel } from "@/containers/admin/admin-panel";
import { AdminAccessGate } from "@/containers/admin/admin-access-gate";

export const metadata: Metadata = {
  title: "Admin Console | Rhinover CRM",
  description: "Platform administration for customer signups, workspace subscriptions, and financial telemetry.",
};

export default function AdminPage() {
  return (
    <AdminAccessGate>
      <AdminPanel />
    </AdminAccessGate>
  );
}
