"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bot,
  Play,
  Save,
  Rocket,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  Zap,
  Sliders,
  Layers,
  Activity,
  Plus,
  Trash2,
  ExternalLink,
  ChevronRight,
  Terminal,
  Shield,
  Search,
  Mail,
  Send,
  Building2,
  FileText,
  MessageSquare,
  Loader2,
  XCircle,
  Copy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  useAgentDetailQuery,
  useUpdateAgentMutation,
  useCreateVersionMutation,
  useDeployVersionMutation,
  useCreateTriggerMutation,
  useUpdateTriggerMutation,
  useDeleteTriggerMutation,
  useRunAgentMutation,
  useAgentRunsQuery,
  useRunDetailsQuery,
} from "@/hooks/http-api/agent/useAgentBuilderApi";
import {
  AgentVersionItem,
  AgentTriggerItem,
  AgentRunItem,
} from "@/services/agent/agent-builder-service";
import { toast } from "sonner";

interface AgentStudioProps {
  agentId: string | number;
}

const CRM_TOOLS = [
  {
    key: "search_crm",
    label: "Search CRM Records",
    icon: Search,
    description: "Allows the agent to search across companies, contacts, deals, and leads.",
  },
  {
    key: "draft_email",
    label: "Draft & Send Outbound Emails",
    icon: Mail,
    description: "Generates tailored email drafts for leads and contacts.",
  },
  {
    key: "log_activity",
    label: "Log Notes & Activities",
    icon: FileText,
    description: "Creates meeting logs, call notes, and deal progress entries automatically.",
  },
  {
    key: "post_slack",
    label: "Post to Slack Channels",
    icon: MessageSquare,
    description: "Dispatches alerts, deal win announcements, and digests to linked Slack channels.",
  },
  {
    key: "enrich_company",
    label: "Trigger Live Data Enrichment",
    icon: Building2,
    description: "Dispatches domain logo, favicon, and social profile resolution tasks.",
  },
];

const AVAILABLE_MODELS = [
  { id: "gemini-2.0-flash", name: "Gemini 2.0 Flash", provider: "Google AI" },
  { id: "claude-3-5-sonnet", name: "Claude 3.5 Sonnet", provider: "Anthropic" },
  { id: "gpt-4o", name: "GPT-4o", provider: "OpenAI" },
];

export function AgentStudio({ agentId }: AgentStudioProps) {
  const router = useRouter();
  const { data: agent, isLoading: isAgentLoading } = useAgentDetailQuery(agentId);
  const updateAgentMutation = useUpdateAgentMutation(agentId);
  const createVersionMutation = useCreateVersionMutation(agentId);
  const deployVersionMutation = useDeployVersionMutation(agentId);
  const createTriggerMutation = useCreateTriggerMutation(agentId);
  const updateTriggerMutation = useUpdateTriggerMutation(agentId);
  const deleteTriggerMutation = useDeleteTriggerMutation(agentId);
  const runAgentMutation = useRunAgentMutation(agentId);
  const { data: runs = [], refetch: refetchRuns } = useAgentRunsQuery(agentId, 30);

  const [activeTab, setActiveTab] = useState<"instructions" | "capabilities" | "triggers" | "runs">("instructions");

  // Version editing state
  const [selectedVersionId, setSelectedVersionId] = useState<number | null>(null);
  const [instructions, setInstructions] = useState("");
  const [selectedModel, setSelectedModel] = useState("gemini-2.0-flash");
  const [enabledTools, setEnabledTools] = useState<string[]>(["search_crm", "log_activity"]);

  // Sandbox Test Dialog
  const [isSandboxOpen, setIsSandboxOpen] = useState(false);
  const [sandboxPrompt, setSandboxPrompt] = useState("");
  const [sandboxRecordId, setSandboxRecordId] = useState("");

  // Inspect Run Drawer
  const [inspectRunId, setInspectRunId] = useState<number | null>(null);
  const { data: activeRunDetail } = useRunDetailsQuery(inspectRunId || 0);

  // Trigger Creation Dialog
  const [isTriggerModalOpen, setIsTriggerModalOpen] = useState(false);
  const [triggerName, setTriggerName] = useState("");
  const [triggerType, setTriggerType] = useState<"EVENT" | "SCHEDULE" | "MANUAL">("EVENT");
  const [triggerEventName, setTriggerEventName] = useState("deal.won");
  const [triggerCron, setTriggerCron] = useState("0 9 * * 1-5");

  // Sync state when agent loads or active version changes
  useEffect(() => {
    if (agent?.versions?.length) {
      const activeVersion =
        agent.versions.find((v) => v.id === agent.currentVersionId) ||
        agent.versions[0];
      setSelectedVersionId(activeVersion.id);
      setInstructions(activeVersion.instructions || "");
      setSelectedModel(activeVersion.modelId || "gemini-2.0-flash");
      if (activeVersion.manifest?.tools) {
        setEnabledTools(activeVersion.manifest.tools);
      }
    }
  }, [agent]);

  const handleSelectVersion = (version: AgentVersionItem) => {
    setSelectedVersionId(version.id);
    setInstructions(version.instructions || "");
    setSelectedModel(version.modelId || "gemini-2.0-flash");
    if (version.manifest?.tools) {
      setEnabledTools(version.manifest.tools);
    }
  };

  const handleSaveNewVersion = async () => {
    try {
      const newVersion = await createVersionMutation.mutateAsync({
        instructions,
        modelId: selectedModel,
        manifest: {
          tools: enabledTools,
        },
      });
      setSelectedVersionId(newVersion.id);
    } catch (e) {
      // handled by mutation
    }
  };

  const handleDeployVersion = async () => {
    if (!selectedVersionId) return;
    try {
      await deployVersionMutation.mutateAsync(selectedVersionId);
    } catch (e) {
      // handled by mutation
    }
  };

  const handleToggleTool = (toolKey: string) => {
    setEnabledTools((prev) =>
      prev.includes(toolKey) ? prev.filter((k) => k !== toolKey) : [...prev, toolKey]
    );
  };

  const handleCreateTrigger = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!triggerName.trim()) return;

    const config: Record<string, any> = {};
    if (triggerType === "EVENT") {
      config.event = triggerEventName;
    } else if (triggerType === "SCHEDULE") {
      config.cron = triggerCron;
    }

    try {
      await createTriggerMutation.mutateAsync({
        name: triggerName,
        type: triggerType,
        config,
        enabled: true,
      });
      setIsTriggerModalOpen(false);
      setTriggerName("");
    } catch (e) {
      // handled
    }
  };

  const handleRunSandbox = async () => {
    try {
      await runAgentMutation.mutateAsync({
        input: {
          prompt: sandboxPrompt || "Evaluate CRM accounts and summarize next best actions.",
          recordId: sandboxRecordId || undefined,
        },
      });
      setIsSandboxOpen(false);
      setSandboxPrompt("");
      setActiveTab("runs");
      refetchRuns();
    } catch (e) {
      // handled
    }
  };

  if (isAgentLoading || !agent) {
    return (
      <div className="flex h-[80vh] items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">Loading Agent Studio...</p>
        </div>
      </div>
    );
  }

  const activeVersion = agent.versions.find((v) => v.id === selectedVersionId);
  const isDeployedVersion = agent.currentVersionId === selectedVersionId;

  return (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] bg-background">
      {/* Top Studio Header */}
      <header className="border-b bg-card/60 backdrop-blur-md px-6 py-4 sticky top-0 z-20">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="icon"
              asChild
              className="h-9 w-9 rounded-full border border-border/50 hover:bg-muted"
            >
              <Link href="/agent/builder">
                <ArrowLeft className="h-4 w-4" />
              </Link>
            </Button>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500/20 via-primary/20 to-violet-500/20 border border-primary/30 text-primary shadow-sm">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-bold tracking-tight text-foreground">
                    {agent.name}
                  </h1>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button
                        className={cn(
                          "px-2 py-0.5 rounded-full text-[11px] font-semibold border uppercase tracking-wider flex items-center gap-1.5 transition-colors",
                          agent.status === "LIVE"
                            ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30 hover:bg-emerald-500/20"
                            : agent.status === "PAUSED"
                            ? "bg-amber-500/10 text-amber-500 border-amber-500/30 hover:bg-amber-500/20"
                            : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                        )}
                      >
                        <span
                          className={cn(
                            "h-1.5 w-1.5 rounded-full",
                            agent.status === "LIVE"
                              ? "bg-emerald-500 animate-pulse"
                              : agent.status === "PAUSED"
                              ? "bg-amber-500"
                              : "bg-muted-foreground"
                          )}
                        />
                        {agent.status}
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start">
                      <DropdownMenuItem
                        onClick={() => updateAgentMutation.mutate({ status: "LIVE" })}
                      >
                        Set to LIVE
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => updateAgentMutation.mutate({ status: "PAUSED" })}
                      >
                        Set to PAUSED
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() => updateAgentMutation.mutate({ status: "DRAFT" })}
                      >
                        Set to DRAFT
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <p className="text-xs text-muted-foreground">
                  {agent.description || "No description provided."}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSandboxOpen(true)}
              className="gap-1.5 border-primary/20 text-primary hover:bg-primary/10"
            >
              <Play className="h-3.5 w-3.5 fill-current" />
              Run Sandbox Test
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={handleSaveNewVersion}
              disabled={createVersionMutation.isPending}
              className="gap-1.5"
            >
              {createVersionMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Save className="h-3.5 w-3.5" />
              )}
              Save as New Version
            </Button>

            <Button
              variant={isDeployedVersion ? "outline" : "default"}
              size="sm"
              onClick={handleDeployVersion}
              disabled={
                deployVersionMutation.isPending ||
                !selectedVersionId ||
                isDeployedVersion
              }
              className="gap-1.5 font-medium"
            >
              {deployVersionMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : isDeployedVersion ? (
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              ) : (
                <Rocket className="h-3.5 w-3.5" />
              )}
              {isDeployedVersion ? "Currently Deployed" : "Deploy Version"}
            </Button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 mt-4 border-t pt-3 -mb-1">
          <button
            onClick={() => setActiveTab("instructions")}
            className={cn(
              "px-3.5 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2",
              activeTab === "instructions"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Sparkles className="h-3.5 w-3.5" />
            Instructions & Persona
          </button>
          <button
            onClick={() => setActiveTab("capabilities")}
            className={cn(
              "px-3.5 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2",
              activeTab === "capabilities"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Sliders className="h-3.5 w-3.5" />
            Capabilities & Tools ({enabledTools.length})
          </button>
          <button
            onClick={() => setActiveTab("triggers")}
            className={cn(
              "px-3.5 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2",
              activeTab === "triggers"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Zap className="h-3.5 w-3.5" />
            Triggers ({agent.triggers?.length || 0})
          </button>
          <button
            onClick={() => setActiveTab("runs")}
            className={cn(
              "px-3.5 py-1.5 text-xs font-medium rounded-md transition-all flex items-center gap-2",
              activeTab === "runs"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <Activity className="h-3.5 w-3.5" />
            Run History ({runs.length})
          </button>
        </div>
      </header>

      {/* Main Studio Body */}
      <main className="flex-1 p-6 max-w-7xl w-full mx-auto">
        {/* Tab 1: Instructions & Persona */}
        {activeTab === "instructions" && (
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="lg:col-span-3 space-y-4">
              <div className="bg-card border rounded-xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-semibold text-foreground">
                      System Instructions & Objective
                    </h2>
                    <p className="text-xs text-muted-foreground">
                      Define the persona, role, reasoning behavior, and CRM constraints for this agent.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono">
                      {instructions.length} chars
                    </span>
                  </div>
                </div>

                <Textarea
                  value={instructions}
                  onChange={(e) => setInstructions(e.target.value)}
                  rows={16}
                  placeholder="You are an autonomous CRM Revenue Operations agent. Your mission is to..."
                  className="font-mono text-xs leading-relaxed resize-y bg-background border-muted"
                />

                <div className="flex items-center justify-between pt-2 border-t">
                  <p className="text-[11px] text-muted-foreground">
                    Modifications will be staged as a draft until you save a new version.
                  </p>
                  <Button
                    size="sm"
                    onClick={handleSaveNewVersion}
                    disabled={createVersionMutation.isPending}
                    className="gap-1.5"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Save Changes to New Version
                  </Button>
                </div>
              </div>
            </div>

            {/* Sidebar: Model and Version History */}
            <div className="space-y-4">
              <div className="bg-card border rounded-xl p-4 shadow-sm space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  AI Model Configuration
                </h3>
                <div className="space-y-2">
                  {AVAILABLE_MODELS.map((model) => (
                    <label
                      key={model.id}
                      onClick={() => setSelectedModel(model.id)}
                      className={cn(
                        "flex items-center justify-between p-2.5 rounded-lg border text-xs cursor-pointer transition-all",
                        selectedModel === model.id
                          ? "border-primary bg-primary/5 text-foreground font-medium"
                          : "border-border/60 hover:bg-muted/50 text-muted-foreground"
                      )}
                    >
                      <div>
                        <div className="text-foreground font-medium">{model.name}</div>
                        <div className="text-[10px] text-muted-foreground">{model.provider}</div>
                      </div>
                      {selectedModel === model.id && (
                        <CheckCircle2 className="h-4 w-4 text-primary" />
                      )}
                    </label>
                  ))}
                </div>
              </div>

              <div className="bg-card border rounded-xl p-4 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Version History
                  </h3>
                  <span className="text-[11px] text-muted-foreground">
                    {agent.versions?.length || 0} versions
                  </span>
                </div>

                <div className="space-y-1.5 max-h-[300px] overflow-y-auto pr-1">
                  {agent.versions?.map((v) => {
                    const isSelected = selectedVersionId === v.id;
                    const isLive = agent.currentVersionId === v.id;
                    return (
                      <button
                        key={v.id}
                        onClick={() => handleSelectVersion(v)}
                        className={cn(
                          "w-full text-left p-2.5 rounded-lg border text-xs flex items-center justify-between transition-all",
                          isSelected
                            ? "border-primary bg-primary/10"
                            : "border-border/50 hover:bg-muted/60"
                        )}
                      >
                        <div>
                          <div className="font-semibold flex items-center gap-1.5">
                            Version {v.versionNumber}
                            {isLive && (
                              <span className="text-[9px] uppercase px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-500 font-bold">
                                Live
                              </span>
                            )}
                          </div>
                          <div className="text-[10px] text-muted-foreground">
                            {new Date(v.createdAt).toLocaleDateString()} • {v.modelId}
                          </div>
                        </div>
                        <ChevronRight className="h-3.5 w-3.5 text-muted-foreground" />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Capabilities & Tools */}
        {activeTab === "capabilities" && (
          <div className="space-y-6">
            <div className="bg-card border rounded-xl p-5 shadow-sm space-y-2">
              <h2 className="text-sm font-semibold text-foreground">
                Autonomous CRM Tool Integrations
              </h2>
              <p className="text-xs text-muted-foreground">
                Grant your custom agent secure read/write capabilities to interact with CRM contacts, deals, notes, and external channels.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {CRM_TOOLS.map((tool) => {
                const IconComponent = tool.icon;
                const isEnabled = enabledTools.includes(tool.key);

                return (
                  <div
                    key={tool.key}
                    className={cn(
                      "flex items-start justify-between p-4 rounded-xl border transition-all",
                      isEnabled
                        ? "bg-card border-primary/40 shadow-sm"
                        : "bg-muted/20 border-border/60 opacity-80"
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <div
                        className={cn(
                          "p-2 rounded-lg border",
                          isEnabled
                            ? "bg-primary/10 text-primary border-primary/20"
                            : "bg-muted text-muted-foreground border-border"
                        )}
                      >
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-semibold text-foreground">
                          {tool.label}
                        </h4>
                        <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                          {tool.description}
                        </p>
                      </div>
                    </div>

                    <Switch
                      checked={isEnabled}
                      onCheckedChange={() => handleToggleTool(tool.key)}
                      className="ml-3 shrink-0"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end">
              <Button
                onClick={handleSaveNewVersion}
                disabled={createVersionMutation.isPending}
                className="gap-1.5"
              >
                <Save className="h-3.5 w-3.5" />
                Save Tools to Version
              </Button>
            </div>
          </div>
        )}

        {/* Tab 3: Triggers */}
        {activeTab === "triggers" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-card border rounded-xl p-5 shadow-sm">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Automation & Event Triggers
                </h2>
                <p className="text-xs text-muted-foreground">
                  Configure when this agent should automatically trigger and execute autonomous workflows.
                </p>
              </div>
              <Button
                onClick={() => setIsTriggerModalOpen(true)}
                size="sm"
                className="gap-1.5"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Trigger
              </Button>
            </div>

            {agent.triggers?.length === 0 ? (
              <div className="p-12 text-center border rounded-xl bg-card border-dashed">
                <Zap className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                <h3 className="text-xs font-semibold text-foreground">No Triggers Configured</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
                  Add an event trigger like Deal Won or a scheduled cron to run this agent automatically.
                </p>
                <Button
                  onClick={() => setIsTriggerModalOpen(true)}
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add First Trigger
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {agent.triggers?.map((trigger) => (
                  <div
                    key={trigger.id}
                    className="p-4 rounded-xl border bg-card shadow-sm space-y-3"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary border border-primary/20">
                          {trigger.type === "EVENT" ? (
                            <Zap className="h-4 w-4" />
                          ) : trigger.type === "SCHEDULE" ? (
                            <Clock className="h-4 w-4" />
                          ) : (
                            <Play className="h-4 w-4" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-semibold text-foreground">
                            {trigger.name}
                          </h4>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground">
                            {trigger.type}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Switch
                          checked={trigger.enabled}
                          onCheckedChange={(val) =>
                            updateTriggerMutation.mutate({
                              triggerId: trigger.id,
                              payload: { enabled: val },
                            })
                          }
                        />
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteTriggerMutation.mutate(trigger.id)}
                          className="h-7 w-7 text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>

                    <div className="bg-muted/40 rounded-lg p-2.5 text-[11px] font-mono text-muted-foreground border">
                      {trigger.type === "EVENT" && (
                        <span>On event: <strong className="text-foreground">{trigger.config?.event || "deal.won"}</strong></span>
                      )}
                      {trigger.type === "SCHEDULE" && (
                        <span>Cron schedule: <strong className="text-foreground">{trigger.config?.cron || "0 9 * * 1-5"}</strong></span>
                      )}
                      {trigger.type === "MANUAL" && (
                        <span>Triggered via Studio or CRM Record Panel</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Run History & Sandbox */}
        {activeTab === "runs" && (
          <div className="space-y-6">
            <div className="flex items-center justify-between bg-card border rounded-xl p-5 shadow-sm">
              <div>
                <h2 className="text-sm font-semibold text-foreground">
                  Agent Execution History & Event Telemetry
                </h2>
                <p className="text-xs text-muted-foreground">
                  Inspect completed and active agent runs, token utilization, and full step-by-step logs.
                </p>
              </div>
              <Button
                onClick={() => setIsSandboxOpen(true)}
                size="sm"
                className="gap-1.5"
              >
                <Play className="h-3.5 w-3.5 fill-current" />
                Launch Sandbox Execution
              </Button>
            </div>

            {runs.length === 0 ? (
              <div className="p-12 text-center border rounded-xl bg-card border-dashed">
                <Activity className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                <h3 className="text-xs font-semibold text-foreground">No Agent Runs Yet</h3>
                <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1 mb-4">
                  Run a sandbox test or wait for an automated event trigger to fire.
                </p>
                <Button
                  onClick={() => setIsSandboxOpen(true)}
                  size="sm"
                  variant="outline"
                  className="gap-1.5"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Run First Execution
                </Button>
              </div>
            ) : (
              <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
                <table className="w-full text-xs">
                  <thead className="bg-muted/50 border-b text-muted-foreground uppercase tracking-wider text-[10px]">
                    <tr>
                      <th className="py-2.5 px-4 text-left font-semibold">Run ID</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Status</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Trigger</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Model</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Tokens</th>
                      <th className="py-2.5 px-4 text-left font-semibold">Started</th>
                      <th className="py-2.5 px-4 text-right font-semibold">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {runs.map((run) => (
                      <tr
                        key={run.id}
                        className="hover:bg-muted/30 transition-colors"
                      >
                        <td className="py-3 px-4 font-mono font-medium text-foreground">
                          #{run.id}
                        </td>
                        <td className="py-3 px-4">
                          <span
                            className={cn(
                              "px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border",
                              run.status === "SUCCEEDED"
                                ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/30"
                                : run.status === "RUNNING"
                                ? "bg-blue-500/10 text-blue-500 border-blue-500/30 animate-pulse"
                                : run.status === "FAILED"
                                ? "bg-rose-500/10 text-rose-500 border-rose-500/30"
                                : "bg-muted text-muted-foreground border-border"
                            )}
                          >
                            {run.status}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-muted-foreground font-mono">
                          {run.triggerType}
                        </td>
                        <td className="py-3 px-4 text-foreground font-medium">
                          {run.modelId || "gemini-2.0-flash"}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground font-mono">
                          {run.inputTokens || run.outputTokens
                            ? `${(run.inputTokens || 0) + (run.outputTokens || 0)} tok`
                            : "—"}
                        </td>
                        <td className="py-3 px-4 text-muted-foreground">
                          {run.startedAt
                            ? new Date(run.startedAt).toLocaleTimeString()
                            : new Date(run.createdAt).toLocaleTimeString()}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setInspectRunId(run.id)}
                            className="h-7 text-xs text-primary hover:text-primary hover:bg-primary/10 gap-1"
                          >
                            Inspect Logs
                            <ChevronRight className="h-3 w-3" />
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Sandbox Execution Modal */}
      <Dialog open={isSandboxOpen} onOpenChange={setIsSandboxOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Terminal className="h-5 w-5 text-primary" />
              Run Agent in Sandbox
            </DialogTitle>
            <DialogDescription className="text-xs">
              Execute this agent in an isolated test run. It will use the currently active instructions and tools.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Prompt / Task Instruction
              </label>
              <Textarea
                value={sandboxPrompt}
                onChange={(e) => setSandboxPrompt(e.target.value)}
                placeholder="Ex: Review Acme Corp and generate an executive deal strategy briefing."
                rows={4}
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Target Record ID (Optional)
              </label>
              <Input
                value={sandboxRecordId}
                onChange={(e) => setSandboxRecordId(e.target.value)}
                placeholder="Ex: 42 (Lead, Deal, or Company ID)"
                className="text-xs"
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setIsSandboxOpen(false)}
            >
              Cancel
            </Button>
            <Button
              size="sm"
              onClick={handleRunSandbox}
              disabled={runAgentMutation.isPending}
              className="gap-1.5"
            >
              {runAgentMutation.isPending ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="h-3.5 w-3.5 fill-current" />
              )}
              Execute Sandbox Run
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Trigger Modal */}
      <Dialog open={isTriggerModalOpen} onOpenChange={setIsTriggerModalOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-base">
              <Zap className="h-5 w-5 text-primary" />
              Create Automation Trigger
            </DialogTitle>
            <DialogDescription className="text-xs">
              Specify when this agent triggers automatically across the CRM lifecycle.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleCreateTrigger} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Trigger Name
              </label>
              <Input
                value={triggerName}
                onChange={(e) => setTriggerName(e.target.value)}
                placeholder="Ex: Trigger on Deal Won"
                required
                className="text-xs"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-foreground">
                Trigger Type
              </label>
              <div className="grid grid-cols-3 gap-2">
                {(["EVENT", "SCHEDULE", "MANUAL"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTriggerType(t)}
                    className={cn(
                      "py-2 text-xs font-medium rounded-lg border transition-all",
                      triggerType === t
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:bg-muted"
                    )}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {triggerType === "EVENT" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  CRM Event Type
                </label>
                <select
                  value={triggerEventName}
                  onChange={(e) => setTriggerEventName(e.target.value)}
                  className="w-full text-xs rounded-md border border-input bg-background p-2"
                >
                  <option value="deal.won">deal.won</option>
                  <option value="deal.lost">deal.lost</option>
                  <option value="deal.created">deal.created</option>
                  <option value="lead.score_high">lead.score_high</option>
                  <option value="meeting.scheduled">meeting.scheduled</option>
                  <option value="company.enriched">company.enriched</option>
                </select>
              </div>
            )}

            {triggerType === "SCHEDULE" && (
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-foreground">
                  Cron Expression
                </label>
                <Input
                  value={triggerCron}
                  onChange={(e) => setTriggerCron(e.target.value)}
                  placeholder="0 9 * * 1-5"
                  className="text-xs font-mono"
                />
                <p className="text-[10px] text-muted-foreground">
                  Default: Every weekday at 9:00 AM
                </p>
              </div>
            )}

            <DialogFooter className="pt-2">
              <Button
                variant="outline"
                size="sm"
                type="button"
                onClick={() => setIsTriggerModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                type="submit"
                disabled={createTriggerMutation.isPending}
                className="gap-1.5"
              >
                {createTriggerMutation.isPending && (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                )}
                Create Trigger
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Inspect Run Drawer / Sheet */}
      <Sheet open={!!inspectRunId} onOpenChange={(open) => !open && setInspectRunId(null)}>
        <SheetContent className="sm:max-w-xl overflow-y-auto">
          <SheetHeader>
            <SheetTitle className="text-sm font-bold flex items-center gap-2">
              <Terminal className="h-4 w-4 text-primary" />
              Agent Run Telemetry #{inspectRunId}
            </SheetTitle>
            <SheetDescription className="text-xs">
              Complete step-by-step reasoning trace, tool calls, and LLM output.
            </SheetDescription>
          </SheetHeader>

          {activeRunDetail ? (
            <div className="mt-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2 bg-muted/40 p-3 rounded-lg border">
                <div>
                  <span className="text-muted-foreground text-[10px] uppercase font-semibold">
                    Status
                  </span>
                  <div className="font-semibold text-foreground mt-0.5">
                    {activeRunDetail.status}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground text-[10px] uppercase font-semibold">
                    Model
                  </span>
                  <div className="font-semibold text-foreground mt-0.5">
                    {activeRunDetail.modelId || "gemini-2.0-flash"}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground text-[10px] uppercase font-semibold">
                    Tokens (In / Out)
                  </span>
                  <div className="font-mono text-foreground mt-0.5">
                    {activeRunDetail.inputTokens || 0} / {activeRunDetail.outputTokens || 0}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground text-[10px] uppercase font-semibold">
                    Cost
                  </span>
                  <div className="font-mono text-foreground mt-0.5">
                    ${(activeRunDetail.costUsd || 0).toFixed(4)}
                  </div>
                </div>
              </div>

              {activeRunDetail.summary && (
                <div className="space-y-1">
                  <span className="text-muted-foreground text-[10px] uppercase font-semibold">
                    Executive Summary / Result
                  </span>
                  <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg text-foreground whitespace-pre-wrap leading-relaxed">
                    {activeRunDetail.summary}
                  </div>
                </div>
              )}

              {/* Event Logs Trace */}
              <div className="space-y-2">
                <span className="text-muted-foreground text-[10px] uppercase font-semibold">
                  Execution Event Stream ({activeRunDetail.events?.length || 0} events)
                </span>
                <div className="space-y-1.5 max-h-[350px] overflow-y-auto">
                  {activeRunDetail.events?.map((ev) => (
                    <div
                      key={ev.id}
                      className="p-2.5 rounded-lg border bg-card text-[11px] font-mono space-y-1"
                    >
                      <div className="flex items-center justify-between text-muted-foreground">
                        <span className="font-bold text-primary">#{ev.sequence} {ev.type}</span>
                        <span>{new Date(ev.emittedAt).toLocaleTimeString()}</span>
                      </div>
                      <pre className="text-[10px] text-foreground overflow-x-auto whitespace-pre-wrap bg-muted/30 p-1.5 rounded">
                        {JSON.stringify(ev.data, null, 2)}
                      </pre>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex h-40 items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin text-primary" />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
}
