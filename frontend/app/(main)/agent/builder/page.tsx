import { Metadata } from "next";
import { AgentCatalog } from "@/components/agent-builder/agent-catalog";

export const metadata: Metadata = {
  title: "Agent Studio & Builder | Rhinover CRM",
  description: "Create, configure, test, and deploy autonomous custom AI agents across the CRM.",
};

export default function AgentBuilderPage() {
  return <AgentCatalog />;
}
