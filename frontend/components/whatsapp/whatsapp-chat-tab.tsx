"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { toast } from "sonner";
import {
  MessageSquare,
  Send,
  Check,
  CheckCheck,
  Clock,
  AlertCircle,
  ExternalLink,
  Sparkles,
  Phone,
  ShieldCheck,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  useWhatsAppSettingsApi,
  useWhatsAppMessagesApi,
  useSendWhatsAppMessageApi,
} from "@/hooks/http-api/whatsapp/useWhatsAppApi";
import { WhatsAppMessageStatus } from "@/services/whatsapp/iwhatsapp-service";

interface WhatsAppChatTabProps {
  recipientPhone?: string | null;
  leadId?: number;
  dealId?: number;
  contactId?: number;
  recipientName?: string;
}

const TEMPLATES = [
  {
    label: "👋 Introduction",
    text: "Hi, thanks for connecting with us! Would you be available for a brief 10-minute walkthrough this week?",
  },
  {
    label: "📅 Meeting Reminder",
    text: "Hi! Just confirming our scheduled meeting for today. Looking forward to our discussion!",
  },
  {
    label: "📄 Proposal Follow-up",
    text: "Hi! I just shared the proposal with your team. Let me know if you have any questions or feedback.",
  },
];

export const WhatsAppChatTab: React.FC<WhatsAppChatTabProps> = ({
  recipientPhone,
  leadId,
  dealId,
  contactId,
  recipientName,
}) => {
  const [messageText, setMessageText] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const { data: settings, isLoading: isLoadingSettings } = useWhatsAppSettingsApi();
  const { data: messagesResponse, isLoading: isLoadingMessages } = useWhatsAppMessagesApi({
    leadId,
    dealId,
    contactId,
  });

  const messages = messagesResponse?.data || [];

  const { mutate: sendMessage, isPending: isSending } = useSendWhatsAppMessageApi(() => {
    setMessageText("");
    toast.success("WhatsApp message dispatched");
  });

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages.length]);

  const handleSend = () => {
    if (!messageText.trim()) return;
    if (!recipientPhone) {
      toast.error("No phone number available for this record");
      return;
    }

    sendMessage({
      toNumber: recipientPhone,
      body: messageText.trim(),
      leadId,
      dealId,
      contactId,
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
      e.preventDefault();
      handleSend();
    }
  };

  // Loading state
  if (isLoadingSettings) {
    return (
      <div className="flex items-center justify-center p-12">
        <Spinner />
      </div>
    );
  }

  // Unconfigured state
  if (!settings?.isConfigured) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-charcoal-50/50 rounded-lg border border-dashed border-charcoal-200 text-center my-4">
        <div className="size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
          <MessageSquare className="size-6" />
        </div>
        <h4 className="text-sm font-semibold text-charcoal-900 mb-1">
          WhatsApp Integration Not Configured
        </h4>
        <p className="text-xs text-charcoal-500 max-w-sm mb-4">
          Connect your Meta WhatsApp Cloud API credentials to chat with leads and deals directly from this screen.
        </p>
        <Link href="/settings/whatsapp">
          <Button size="sm" className="bg-emerald-600 hover:bg-emerald-700 text-pure-white text-xs gap-1.5">
            <ExternalLink className="size-3.5" />
            Configure WhatsApp Settings
          </Button>
        </Link>
      </div>
    );
  }

  // Missing phone state
  if (!recipientPhone) {
    return (
      <div className="p-8 text-center text-xs text-charcoal-500 bg-charcoal-50/40 rounded-lg border border-charcoal-200 my-4">
        <AlertCircle className="size-6 mx-auto mb-2 text-amber-500" />
        <p className="font-medium text-charcoal-800">No phone number attached to this record.</p>
        <p className="text-charcoal-400 mt-0.5">Please add a valid phone number with country code to start WhatsApp conversations.</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-[520px] bg-pure-white rounded-lg border border-charcoal-200 overflow-hidden shadow-xs">
      {/* Chat Header */}
      <div className="px-4 py-3 bg-charcoal-50/80 border-b border-charcoal-200 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="size-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-semibold text-xs">
            WA
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-charcoal-900">
                {recipientName || "Contact"}
              </span>
              <ShieldCheck className="size-3.5 text-emerald-600" />
            </div>
            <span className="text-[11px] text-charcoal-500 flex items-center gap-1">
              <Phone className="size-2.5" /> {recipientPhone}
            </span>
          </div>
        </div>
        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          WhatsApp Cloud API Active
        </span>
      </div>

      {/* Message Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-3 bg-[#f0f2f5]/40">
        {isLoadingMessages ? (
          <div className="flex items-center justify-center h-full">
            <Spinner />
          </div>
        ) : messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center text-charcoal-400">
            <MessageSquare className="size-8 mb-1.5 opacity-40 text-emerald-600" />
            <p className="text-xs font-medium text-charcoal-700">No WhatsApp messages yet</p>
            <p className="text-[11px]">Choose a quick template below or type a message to start.</p>
          </div>
        ) : (
          messages.map((msg) => {
            const isOutbound = msg.direction === "outbound";
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isOutbound ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[75%] rounded-lg px-3.5 py-2 text-xs leading-relaxed shadow-2xs ${
                    isOutbound
                      ? "bg-emerald-600 text-pure-white rounded-br-none"
                      : "bg-pure-white text-charcoal-800 rounded-bl-none border border-charcoal-200"
                  }`}
                >
                  <p className="whitespace-pre-wrap">{msg.body}</p>
                  <div
                    className={`flex items-center justify-end gap-1 mt-1 text-[10px] ${
                      isOutbound ? "text-emerald-100" : "text-charcoal-400"
                    }`}
                  >
                    <span>
                      {msg.sentAt
                        ? format(new Date(msg.sentAt), "hh:mm a")
                        : "Just now"}
                    </span>
                    {isOutbound && (
                      <span>
                        {msg.status === "read" ? (
                          <CheckCheck className="size-3 text-cyan-200" />
                        ) : msg.status === "delivered" ? (
                          <CheckCheck className="size-3 text-emerald-200" />
                        ) : (
                          <Check className="size-3 text-emerald-200" />
                        )}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Quick Templates */}
      <div className="px-3 py-1.5 bg-charcoal-50/70 border-t border-charcoal-150 flex items-center gap-1.5 overflow-x-auto">
        <span className="text-[10px] uppercase font-semibold text-charcoal-400 tracking-wider shrink-0 flex items-center gap-1">
          <Sparkles className="size-2.5 text-amber-500" /> Templates:
        </span>
        {TEMPLATES.map((tmpl, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => setMessageText(tmpl.text)}
            className="text-[11px] whitespace-nowrap bg-pure-white hover:bg-emerald-50 hover:text-emerald-700 text-charcoal-700 px-2 py-0.5 rounded border border-charcoal-200 shadow-2xs transition-colors cursor-pointer"
          >
            {tmpl.label}
          </button>
        ))}
      </div>

      {/* Composer */}
      <div className="p-3 bg-pure-white border-t border-charcoal-200 flex items-end gap-2">
        <textarea
          value={messageText}
          onChange={(e) => setMessageText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Type a WhatsApp message... (Press ⌘+Enter to send)"
          rows={2}
          className="flex-1 resize-none rounded-md border border-charcoal-200 p-2 text-xs focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 placeholder:text-charcoal-400 bg-pure-white"
        />
        <Button
          size="sm"
          onClick={handleSend}
          disabled={!messageText.trim() || isSending}
          className="h-9 px-3 bg-emerald-600 hover:bg-emerald-700 text-pure-white rounded-md text-xs font-medium gap-1.5 cursor-pointer shrink-0"
        >
          {isSending ? (
            <Spinner className="size-3.5" />
          ) : (
            <>
              <Send className="size-3.5" />
              Send
            </>
          )}
        </Button>
      </div>
    </div>
  );
};
