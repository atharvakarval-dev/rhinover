import Link from "next/link";
import { ArrowUpRight, Braces, ListFilter, PlugZap } from "lucide-react";

import { Card } from "@/components/ui/card";

const settingsItems = [
  {
    title: "Custom properties",
    description: "Manage fields for contacts, companies, and deals.",
    href: "/settings/properties",
    icon: Braces,
  },
  {
    title: "Saved views",
    description: "Configure reusable filters, columns, and record views.",
    href: "/settings/views",
    icon: ListFilter,
  },
  {
    title: "Integrations",
    description: "Manage connected applications and tokens.",
    href: "/settings/integrations",
    icon: PlugZap,
  },
];

export default function SettingsPage() {
  return (
    <main className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6">
      <header className="space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure how your team works in Rhinover.
        </p>
      </header>

      <Card className="gap-0 overflow-hidden p-0">
        <nav aria-label="Settings">
          {settingsItems.map(({ title, description, href, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-4 border-b p-4 transition-colors last:border-b-0 hover:bg-muted/40 focus-visible:z-10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary/10 text-primary">
                <Icon className="size-5" aria-hidden="true" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{title}</span>
                <span className="mt-0.5 block text-sm text-muted-foreground">
                  {description}
                </span>
              </span>
              <ArrowUpRight
                className="size-4 shrink-0 text-muted-foreground"
                aria-hidden="true"
              />
            </Link>
          ))}
        </nav>
      </Card>
    </main>
  );
}