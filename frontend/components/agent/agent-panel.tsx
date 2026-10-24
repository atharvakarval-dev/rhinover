"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Sparkles,
  Send,
  Bot,
  FileText,
  Check,
  Zap,
  CalendarCheck,
  MessageCircle,
  Flame,
  FilePlus2,
} from "lucide-react";
import Link from "next/link";
import { useLeadChatApi } from "@/hooks/http-api/agent/useLeadChatApi";
import { useAiSettingsApi } from "@/hooks/http-api/agent/useAiSettingsApi";
import { useAgentActionApi } from "@/hooks/http-api/agent/useAgentActionApi";
import { ContactBriefCard } from "./contact-brief-card";
import { FactsLedger } from "./facts-ledger";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Spinner } from "@/components/ui/spinner";
import { CrmRecordType } from "@/services/agent/agent-service";

interface AgentPanelProps {
  leadId?: number;
  recordId?: number;
  recordType?: CrmRecordType;
}

export const AgentPanel: React.FC<AgentPanelProps> = ({
  leadId,
  recordId,
  recordType = "lead",
}) => {
  const targetId = recordId ?? leadId ?? 0;
  const targetType = recordType;
  const [activeSubTab, setActiveSubTab] = useState<"dossier" | "copilot">("dossier");
  const [inputMessage, setInputMessage] = useState("");
  const chatScrollRef = useRef<HTMLDivElement>(null);

  const {
    data: chatHistory = [],
    isLoading: isChatLoading,
    sendMessage,
    isSending,
    clarify,
    isClarifying,
  } = useLeadChatApi(targetId, targetType);

  const { executeAction, isExecuting } = useAgentActionApi(targetId, targetType);

  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatHistory, activeSubTab]);

  const handleSend = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputMessage.trim() || isSending) return;
    sendMessage(inputMessage.trim());
    setInputMessage("");
  };

  const promptSuggestions = targetType === "deal"
    ? [
        "What is the stage-advancement strategy?",
        "Draft email to the economic buyer",
        "What are the primary deal risks?",
        "Propose closing concessions & pricing",
      ]
    : targetType === "company"
    ? [
        "Summarize account profile & expansion opportunities",
        "Draft executive outreach email to CEO/CTO",
        "What pain points should we focus on?",
        "Propose account review meeting agenda",
      ]
    : targetType === "contact"
    ? [
        "Draft a personalized outreach email",
        "What are this contact's primary talking points?",
        "Schedule a discovery call with this stakeholder",
        "Suggest objection handling angles",
      ]
    : [
        "What pages did this prospect browse?",
        "Draft a personalized email for this lead",
        "What are the best pitch angles for this company?",
        "Summarize their business background",
      ];

  const { data: aiSettings } = useAiSettingsApi();

  return (
    <div className="flex flex-col gap-4">
      {/* BYOK Status Banner if no key configured */}
      {!aiSettings?.hasKey && (
        <div className="flex items-center justify-between rounded-lg border border-spruce-200 bg-spruce-50/60 p-3 text-xs text-spruce-900">
          <div className="flex items-center gap-2">
            <Sparkles className="size-4 text-spruce-700 shrink-0" />
            <span>
              Running on heuristic mode. Connect your own <strong>OpenAI, Gemini, or Claude API key</strong> to unlock autonomous live research and custom AI copilot responses.
            </span>
          </div>
          <Link
            href="/settings/ai"
            className="shrink-0 rounded-md bg-spruce-800 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-spruce-900 transition-colors"
          >
            Configure Key →
          </Link>
        </div>
      )}

      {/* 1-Click Agent CRM Actions Bar */}
      <div className="rounded-xl border border-emerald-200 bg-gradient-to-r from-emerald-50/70 via-white to-spruce-50/50 p-3 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <div className="grid size-7 place-items-center rounded-md bg-spruce-800 text-emerald-300 shadow-xs">
              <Zap className="size-4" />
            </div>
            <div>
              <h5 className="text-xs font-semibold text-spruce-950">
                1-Click Agent CRM Actions
              </h5>
              <p className="text-[10px] text-spruce-mist">
                Execute automated CRM workflows directly from prospect intelligence
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <Button
              size="sm"
              variant="outline"
              onClick={() => executeAction({ action: "create_task" })}
              disabled={isExecuting}
              className="h-7.5 px-2.5 text-xs bg-white hover:bg-emerald-50 border-emerald-300 text-emerald-900 font-medium gap-1.5 shadow-2xs cursor-pointer"
            >
              <CalendarCheck className="size-3.5 text-emerald-700" />
              Schedule SLA Task
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => executeAction({ action: "send_whatsapp" })}
              disabled={isExecuting}
              className="h-7.5 px-2.5 text-xs bg-white hover:bg-emerald-50 border-emerald-300 text-emerald-900 font-medium gap-1.5 shadow-2xs cursor-pointer"
            >
              <MessageCircle className="size-3.5 text-emerald-700" />
              WhatsApp Intro
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                executeAction({
                  action: "update_lead",
                  params: { leadTemperature: "HOT" },
                })
              }
              disabled={isExecuting}
              className="h-7.5 px-2.5 text-xs bg-white hover:bg-amber-50 border-amber-300 text-amber-950 font-medium gap-1.5 shadow-2xs cursor-pointer"
            >
              <Flame className="size-3.5 text-amber-600" />
              Mark as HOT
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                executeAction({
                  action: "add_timeline_note",
                  params: {
                    note: "AI Copilot: Reviewed prospect journey & recommended high-velocity follow-up.",
                  },
                })
              }
              disabled={isExecuting}
              className="h-7.5 px-2.5 text-xs bg-white hover:bg-spruce-50 border-spruce-200 text-spruce-900 font-medium gap-1.5 shadow-2xs cursor-pointer"
            >
              <FilePlus2 className="size-3.5 text-spruce-700" />
              Log Note
            </Button>
          </div>
        </div>
      </div>

      {/* Top Toggle */}
      <div className="flex items-center justify-between border-b border-charcoal-100 pb-3">
        <div className="flex items-center gap-1 rounded-lg bg-charcoal-50 p-1">
          <button
            type="button"
            onClick={() => setActiveSubTab("dossier")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeSubTab === "dossier"
                ? "bg-white text-spruce-900 shadow-xs"
                : "text-spruce-mist hover:text-spruce-800"
            }`}
          >
            <FileText className="size-3.5" />
            Executive Dossier &amp; Facts
          </button>
          <button
            type="button"
            onClick={() => setActiveSubTab("copilot")}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
              activeSubTab === "copilot"
                ? "bg-white text-spruce-900 shadow-xs"
                : "text-spruce-mist hover:text-spruce-800"
            }`}
          >
            <Bot className="size-3.5" />
            Agent Copilot Chat
            {chatHistory.length > 0 && (
              <span className="size-1.5 rounded-full bg-emerald-500" />
            )}
          </button>
        </div>

        <div className="hidden sm:flex items-center gap-1.5 text-xs text-spruce-600 font-medium">
          <Sparkles className="size-3.5 text-spruce-500" />
          Autonomous Background Intelligence
        </div>
      </div>

      {activeSubTab === "dossier" ? (
        <div className="flex flex-col gap-4">
          <ContactBriefCard recordId={targetId} recordType={targetType} />
          <FactsLedger recordId={targetId} recordType={targetType} />
        </div>
      ) : (
        <div className="flex flex-col h-[520px] rounded-xl border border-charcoal-100 bg-white shadow-sm overflow-hidden">
          {/* Chat Header */}
          <div className="flex items-center justify-between border-b border-charcoal-100 bg-spruce-50/40 px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="grid size-6 place-items-center rounded-md bg-spruce-100 text-spruce-800">
                <Bot className="size-3.5" />
              </span>
              <div>
                <h5 className="text-xs font-semibold text-spruce-900 capitalize">
                  {targetType} Intelligence Copilot
                </h5>
                <p className="text-[10px] text-spruce-mist">
                  Ask anything about this lead, generate custom drafts, or clarify ambiguous fields
                </p>
              </div>
            </div>
            {aiSettings?.provider && aiSettings.hasKey && (
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-medium text-emerald-800 border border-emerald-200">
                Active: {aiSettings.provider} ({aiSettings.model})
              </span>
            )}
          </div>

          {/* Messages scroller */}
          <div
            ref={chatScrollRef}
            className="flex-1 overflow-y-auto p-4 flex flex-col gap-3"
          >
            {isChatLoading ? (
              <div className="flex flex-1 items-center justify-center">
                <Spinner className="size-5 text-spruce-600" />
              </div>
            ) : chatHistory.length === 0 ? (
              <div className="flex flex-1 flex-col items-center justify-center text-center p-6">
                <Bot className="size-8 text-spruce-400 mb-2" />
                <h6 className="text-xs font-semibold text-spruce-900">
                  Talk to the Record Agent
                </h6>
                <p className="text-[11px] text-spruce-mist max-w-xs mt-1 mb-4">
                  The agent has processed this lead&apos;s inbound inquiry and company data. Pick a question or type your own.
                </p>
                <div className="flex flex-col gap-1.5 w-full max-w-sm">
                  {promptSuggestions.map((prompt, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => sendMessage(prompt)}
                      disabled={isSending}
                      className="text-left rounded-lg border border-spruce-100 bg-spruce-50/50 p-2.5 text-xs text-spruce-800 transition hover:bg-spruce-100/70 cursor-pointer"
                    >
                      &ldquo;{prompt}&rdquo;
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col max-w-[85%] ${
                    msg.role === "user"
                      ? "self-end items-end"
                      : "self-start items-start"
                  }`}
                >
                  <div
                    className={`rounded-xl p-3.5 text-xs leading-relaxed whitespace-pre-wrap ${
                      msg.role === "user"
                        ? "bg-spruce-800 text-white rounded-br-xs"
                        : "bg-charcoal-50 text-spruce-950 border border-charcoal-100 rounded-bl-xs"
                    }`}
                  >
                    {msg.content}
                  </div>

                  {/* Clarification buttons if agent asked for clarification */}
                  {msg.role === "agent" && msg.clarificationOptions && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {msg.clarificationOptions.map((opt) => (
                        <Button
                          key={opt.id}
                          size="sm"
                          variant="outline"
                          onClick={() =>
                            clarify({
                              optionId: opt.id,
                              field: opt.field,
                              value: opt.value,
                            })
                          }
                          disabled={isClarifying}
                          className="h-7 text-xs bg-white hover:bg-spruce-50 border-spruce-200 text-spruce-800 gap-1 cursor-pointer"
                        >
                          <Check className="size-3 text-spruce-600" />
                          {opt.label}
                        </Button>
                      ))}
                    </div>
                  )}

                  <span className="text-[10px] text-spruce-mist mt-1 px-1">
                    {msg.role === "user" ? "You" : "Agent"} ·{" "}
                    {new Date(msg.createdAt).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              ))
            )}

            {isSending && (
              <div className="flex items-center gap-2 self-start rounded-lg bg-charcoal-50 px-3 py-2 text-xs text-spruce-mist border border-charcoal-100">
                <Spinner className="size-3.5 text-spruce-600" />
                <span>Agent is analyzing...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts Bar */}
          <div className="flex items-center gap-1.5 overflow-x-auto border-t border-charcoal-100 bg-[#fbfcfb] px-3 py-1.5">
            <span className="text-[10px] font-semibold uppercase text-spruce-mist shrink-0">
              Suggestions:
            </span>
            {promptSuggestions.map((prompt, i) => (
              <button
                key={i}
                type="button"
                onClick={() => sendMessage(prompt)}
                disabled={isSending}
                className="shrink-0 rounded-md border border-charcoal-100 bg-white px-2 py-0.5 text-[11px] text-spruce-700 hover:bg-spruce-50 cursor-pointer"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Message Input Form */}
          <form
            onSubmit={handleSend}
            className="flex items-center gap-2 border-t border-charcoal-100 bg-white p-3"
          >
            <Input
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Ask the agent to draft a message, evaluate fit, or find details..."
              disabled={isSending}
              className="text-xs h-9 bg-charcoal-50/50 border-charcoal-200"
            />
            <Button
              type="submit"
              size="sm"
              disabled={!inputMessage.trim() || isSending}
              className="h-9 px-3 bg-spruce-800 hover:bg-spruce-900 text-white shrink-0 cursor-pointer"
            >
              <Send className="size-3.5" />
            </Button>
          </form>
        </div>
      )}
    </div>
  );
};
