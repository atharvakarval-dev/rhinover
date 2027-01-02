"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bot,
  Plus,
  Play,
  Sparkles,
  Zap,
  Clock,
  MoreVertical,
  Trash2,
  ExternalLink,
  Activity,
  Layers,
  Cpu,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import {
  useAgentsListQuery,
  useCreateAgentMutation,
  useDeleteAgentMutation,
  useRunAgentMutation,
} from "@/hooks/http-api/agent/useAgentBuilderApi";
import { AgentSummary } from "@/services/agent/agent-builder-service";

export function AgentCatalog() {
  const router = useRouter();
  const { data: agents = [], isLoading } = useAgentsListQuery();
  const createAgentMutation = useCreateAgentMutation();
  const deleteAgentMutation = useDeleteAgentMutation();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newAgentName, setNewAgentName] = useState("");
  const [newAgentDescription, setNewAgentDescription] = useState("");

  const handleCreateAgent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAgentName.trim()) return;

    createAgentMutation.mutate(
      {
        name: newAgentName.trim(),
        description: newAgentDescription.trim() || undefined,
      },
      {
        onSuccess: (created) => {
          setIsCreateOpen(false);
          setNewAgentName("");
          setNewAgentDescription("");
          router.push(`/agent/builder/${created.id}`);
        },
      },
    );
  };

  const liveCount = agents.filter((a) => a.status === "LIVE").length;
  const totalRuns = agents.reduce((sum, a) => sum + (a.runCount || 0), 0);
  const totalTriggers = agents.reduce((sum, a) => sum + (a.triggerCount || 0), 0);

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-charcoal-100">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2">
            <Bot className="size-3.5 text-spruce-700" />
            Autonomous CRM Engine
          </div>
          <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
            Custom Agent Builder
          </h1>
          <p className="text-sm text-spruce-600 mt-1 max-w-xl font-normal leading-relaxed">
            Create, test, and deploy autonomous AI agents with custom personas, CRM tool permissions, event triggers, and sandbox execution logs.
          </p>
        </div>

        <Dialog open={isCreateOpen} onOpenChange={setIsCreateOpen}>
          <DialogTrigger asChild>
            <Button className="h-9 px-4 rounded-full bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium shadow-sm gap-2 shrink-0">
              <Plus className="size-4" />
              Build New Agent
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <form onSubmit={handleCreateAgent}>
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <Bot className="size-5 text-spruce-700" />
                  Create Autonomous Agent
                </DialogTitle>
                <DialogDescription>
                  Define the name and role of your agent. You can configure prompts, tools, and triggers in the Studio.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-spruce-900">
                    Agent Name *
                  </label>
                  <Input
                    placeholder="e.g., Inbound Lead Qualifier or Deal Closer Copilot"
                    value={newAgentName}
                    onChange={(e) => setNewAgentName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-spruce-900">
                    Objective & Role (Optional)
                  </label>
                  <Textarea
                    placeholder="Briefly describe what this agent monitors and executes..."
                    rows={3}
                    value={newAgentDescription}
                    onChange={(e) => setNewAgentDescription(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsCreateOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createAgentMutation.isPending || !newAgentName.trim()}
                  className="bg-spruce-900 hover:bg-spruce-800 text-pure-white gap-2"
                >
                  {createAgentMutation.isPending && (
                    <Loader2 className="size-3.5 animate-spin" />
                  )}
                  Create & Launch Studio
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* KPI Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-pure-white border border-charcoal-100 shadow-2xs">
          <span className="text-[11px] font-medium text-spruce-600 uppercase tracking-wider block">
            Total Agents
          </span>
          <span className="text-2xl font-semibold text-spruce-950 font-display mt-1 block">
            {isLoading ? "…" : agents.length}
          </span>
        </div>
        <div className="p-4 rounded-lg bg-pure-white border border-charcoal-100 shadow-2xs">
          <span className="text-[11px] font-medium text-spruce-600 uppercase tracking-wider block">
            Live Deployments
          </span>
          <span className="text-2xl font-semibold text-emerald-600 font-display mt-1 block">
            {isLoading ? "…" : liveCount}
          </span>
        </div>
        <div className="p-4 rounded-lg bg-pure-white border border-charcoal-100 shadow-2xs">
          <span className="text-[11px] font-medium text-spruce-600 uppercase tracking-wider block">
            Active Triggers
          </span>
          <span className="text-2xl font-semibold text-spruce-950 font-display mt-1 block">
            {isLoading ? "…" : totalTriggers}
          </span>
        </div>
        <div className="p-4 rounded-lg bg-pure-white border border-charcoal-100 shadow-2xs">
          <span className="text-[11px] font-medium text-spruce-600 uppercase tracking-wider block">
            Total Executions
          </span>
          <span className="text-2xl font-semibold text-blue-600 font-display mt-1 block">
            {isLoading ? "…" : totalRuns}
          </span>
        </div>
      </div>

      {/* Agent Cards Grid */}
      {isLoading ? (
        <div className="flex items-center justify-center py-16">
          <Loader2 className="size-8 animate-spin text-spruce-600" />
        </div>
      ) : agents.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-12 text-center bg-pure-white rounded-lg border border-charcoal-100">
          <div className="flex size-14 items-center justify-center rounded-full bg-spruce-50 border border-spruce-100 text-spruce-700 mb-4">
            <Bot className="size-7" />
          </div>
          <h2 className="text-lg font-semibold text-spruce-900">
            No Custom Agents yet
          </h2>
          <p className="text-sm text-spruce-600 mt-1 max-w-md font-normal leading-relaxed">
            Autonomous agents can automatically summarize incoming emails, qualify deals, enrich contact profiles, and post deal wins to Slack.
          </p>
          <Button
            className="mt-6 rounded-full bg-spruce-900 hover:bg-spruce-800 text-pure-white px-6 gap-2"
            onClick={() => setIsCreateOpen(true)}
          >
            <Plus className="size-4" />
            Build Your First Agent
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {agents.map((agent) => (
            <AgentCard
              key={agent.id}
              agent={agent}
              onDelete={() => deleteAgentMutation.mutate(agent.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function AgentCard({
  agent,
  onDelete,
}: {
  agent: AgentSummary;
  onDelete: () => void;
}) {
  const router = useRouter();
  const runAgentMutation = useRunAgentMutation(agent.id);

  const statusBadge = {
    LIVE: "bg-emerald-50 text-emerald-700 border-emerald-200",
    PAUSED: "bg-amber-50 text-amber-700 border-amber-200",
    DRAFT: "bg-slate-50 text-slate-700 border-slate-200",
    DEPLOYING: "bg-blue-50 text-blue-700 border-blue-200 animate-pulse",
    ARCHIVED: "bg-charcoal-mist text-spruce-700 border-charcoal-200",
  }[agent.status] || "bg-charcoal-mist text-spruce-700 border-charcoal-200";

  return (
    <div className="group relative flex flex-col justify-between rounded-lg border border-charcoal-100 bg-pure-white p-5 shadow-2xs hover:border-spruce-300 hover:shadow-xs transition-all">
      <div className="space-y-3">
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span
              className={cn(
                "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium border",
                statusBadge,
              )}
            >
              {agent.status === "LIVE" && (
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              )}
              {agent.status}
            </span>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-medium bg-charcoal-50 text-charcoal-700 border border-charcoal-200/60">
              <Layers className="size-2.5" />
              v{agent.currentVersionNumber}
            </span>
          </div>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                className="size-7 p-0 text-muted-foreground hover:text-foreground"
              >
                <MoreVertical className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive gap-2 text-xs cursor-pointer"
                onClick={onDelete}
              >
                <Trash2 className="size-3.5" />
                Delete Agent
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Title & Description */}
        <div>
          <Link
            href={`/agent/builder/${agent.id}`}
            className="text-base font-semibold text-spruce-950 hover:text-primary transition-colors block truncate"
          >
            {agent.name}
          </Link>
          <p className="text-xs text-spruce-600 font-normal line-clamp-2 mt-1 leading-relaxed">
            {agent.description || "Autonomous CRM agent ready for custom instructions and triggers."}
          </p>
        </div>

        {/* Specs Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5 font-mono text-[10.5px]">
            <Cpu className="size-3" />
            {agent.modelId}
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5">
            <Zap className="size-3 text-amber-500" />
            {agent.triggerCount} trigger{agent.triggerCount === 1 ? "" : "s"}
          </span>
          <span className="inline-flex items-center gap-1 rounded bg-muted/60 px-2 py-0.5">
            <Activity className="size-3 text-blue-500" />
            {agent.runCount} run{agent.runCount === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="mt-5 pt-3.5 border-t border-charcoal-100 flex items-center justify-between gap-2">
        <Button
          variant="outline"
          size="sm"
          className="h-8 rounded-[6px] text-xs border border-charcoal-200 text-spruce-900 gap-1.5"
          disabled={runAgentMutation.isPending}
          onClick={() => runAgentMutation.mutate({})}
        >
          {runAgentMutation.isPending ? (
            <Loader2 className="size-3 animate-spin" />
          ) : (
            <Play className="size-3 text-spruce-700" />
          )}
          Run Now
        </Button>

        <Link href={`/agent/builder/${agent.id}`}>
          <Button
            size="sm"
            className="h-8 rounded-[6px] text-xs bg-spruce-900 hover:bg-spruce-800 text-pure-white gap-1.5"
          >
            Open Studio
            <ExternalLink className="size-3" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
