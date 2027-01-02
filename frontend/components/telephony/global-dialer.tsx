"use client";

import React, { useState } from "react";
import {
  Phone,
  PhoneCall,
  PhoneForwarded,
  PhoneIncoming,
  PhoneOff,
  Mic,
  MicOff,
  Minimize2,
  Maximize2,
  X,
  Delete,
  FileText,
  Volume2,
  Sparkles,
  Building2,
  User,
  Check,
} from "lucide-react";
import { useTelephony } from "@/context/telephony-context";
import { Button } from "@/components/ui/button";

const DIALPAD_KEYS = [
  { digit: "1", sub: "" },
  { digit: "2", sub: "ABC" },
  { digit: "3", sub: "DEF" },
  { digit: "4", sub: "GHI" },
  { digit: "5", sub: "JKL" },
  { digit: "6", sub: "MNO" },
  { digit: "7", sub: "PQRS" },
  { digit: "8", sub: "TUV" },
  { digit: "9", sub: "WXYZ" },
  { digit: "*", sub: "" },
  { digit: "0", sub: "+" },
  { digit: "#", sub: "" },
];

function formatTime(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
}

export const GlobalDialer: React.FC = () => {
  const {
    callStatus,
    callDirection,
    currentNumber,
    contactInfo,
    callDuration,
    isMuted,
    isDialerOpen,
    isMinimized,
    callNotes,
    activeProvider,
    setActiveProvider,
    isTwilioConfigured,
    isExotelConfigured,
    makeCall,
    hangUp,
    acceptCall,
    rejectCall,
    toggleMute,
    sendDigits,
    setCallNotes,
    saveCallNotes,
    closeDialer,
    toggleMinimize,
  } = useTelephony();

  const [inputNumber, setInputNumber] = useState("");
  const [showKeypad, setShowKeypad] = useState(true);
  const [showNotes, setShowNotes] = useState(false);
  const [notesSaved, setNotesSaved] = useState(false);

  // If dialer not open, render nothing
  if (!isDialerOpen) return null;

  const isCallActive =
    callStatus === "calling" || callStatus === "ringing" || callStatus === "connected";
  const canDial = /^\+?[\d ()-]{7,20}$/.test(inputNumber.trim()) && inputNumber.replace(/\D/g, "").length >= 7 && (activeProvider === "exotel" ? isExotelConfigured : isTwilioConfigured);
  const displayNum = isCallActive ? currentNumber : inputNumber;

  const handleKeyPress = (digit: string) => {
    if (callStatus === "connected") {
      sendDigits(digit);
    } else {
      setInputNumber((prev) => prev + digit);
    }
  };

  const handleBackspace = () => {
    setInputNumber((prev) => prev.slice(0, -1));
  };

  const handleSaveNotes = async () => {
    await saveCallNotes();
    setNotesSaved(true);
    setTimeout(() => setNotesSaved(false), 2500);
  };

  // ================= MINIMIZED FLOATING DOCK =================
  if (isMinimized) {
    return (
      <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 bg-spruce-950 text-pure-white px-4 py-2.5 rounded-[4px] shadow-2xl border border-spruce-800 animate-in slide-in-from-bottom-4">
        <div className="flex items-center gap-2">
          {callStatus === "connected" && (
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          )}
          {callStatus === "ringing" && (
            <PhoneIncoming className="w-3.5 h-3.5 text-amber-400 animate-bounce" />
          )}
          <span className="text-xs font-semibold">
            {contactInfo?.name || displayNum || "Live Call"}
          </span>
          {callStatus === "connected" && (
            <span className="text-[11px] font-mono text-emerald-400 bg-emerald-950/60 px-1.5 py-0.5 rounded-[2px] border border-emerald-800/40">
              {formatTime(callDuration)}
            </span>
          )}
        </div>

        <div className="flex items-center gap-1.5 pl-2 border-l border-spruce-800">
          {isCallActive && (
            <button
              onClick={toggleMute}
              className={`p-1.5 rounded-[2px] hover:bg-spruce-800 transition-colors ${
                isMuted ? "text-amber-400" : "text-spruce-300"
              }`}
              title={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
            </button>
          )}

          {isCallActive && (
            <button
              onClick={hangUp}
              className="p-1.5 rounded-[2px] bg-red-600 hover:bg-red-700 text-pure-white transition-colors"
              title="Hang up"
            >
              <PhoneOff className="w-3.5 h-3.5" />
            </button>
          )}

          <button
            onClick={toggleMinimize}
            className="p-1.5 rounded-[2px] hover:bg-spruce-800 text-spruce-300 transition-colors"
            title="Expand"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // ================= EXPANDED FULL DIALER MODAL =================
  return (
    <div className="fixed bottom-6 right-6 z-50 w-80 bg-pure-white border border-charcoal-200 rounded-[4px] shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-150">
      {/* Top Header */}
      <div className="bg-spruce-950 text-pure-white px-3.5 py-2.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-[2px] bg-spruce-900 text-emerald-400">
            <Phone className="w-3.5 h-3.5" />
          </div>
          <div>
            <div className="text-xs font-bold leading-none tracking-tight">
              {callStatus === "connected"
                ? "Active Call"
                : callStatus === "calling"
                ? "Calling..."
                : callStatus === "ringing"
                ? callDirection === "inbound"
                  ? "Incoming Call..."
                  : "Ringing..."
                : "Phone Dialer"}
            </div>
            <div className="text-[10px] text-spruce-400 mt-0.5 flex items-center gap-1.5">
              <span>{activeProvider === "exotel" ? "Exotel Cellular Bridge" : "Twilio WebRTC"}</span>
              {isTwilioConfigured && isExotelConfigured && callStatus === "idle" && (
                <button
                  type="button"
                  onClick={() => setActiveProvider(activeProvider === "twilio" ? "exotel" : "twilio")}
                  className="text-[9px] underline text-emerald-400 hover:text-emerald-300 font-medium"
                >
                  (switch to {activeProvider === "twilio" ? "Exotel" : "Twilio"})
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1">
          <button
            onClick={toggleMinimize}
            className="p-1 rounded-[2px] hover:bg-spruce-900 text-spruce-400 hover:text-pure-white transition-colors"
            title="Minimize"
          >
            <Minimize2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={closeDialer}
            className="p-1 rounded-[2px] hover:bg-spruce-900 text-spruce-400 hover:text-pure-white transition-colors"
            title="Close"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Caller Info / Status Bar */}
      <div className="p-4 bg-charcoal-mist/40 border-b border-charcoal-100 flex flex-col items-center justify-center text-center">
        {/* Contact Avatar / Pulse */}
        <div className="relative mb-2">
          <div
            className={`w-14 h-14 rounded-full flex items-center justify-center font-bold text-base border-2 ${
              callStatus === "connected"
                ? "bg-emerald-50 text-emerald-800 border-emerald-400"
                : callStatus === "ringing"
                ? "bg-amber-50 text-amber-800 border-amber-400 animate-pulse"
                : "bg-spruce-100 text-spruce-900 border-spruce-300"
            }`}
          >
            {contactInfo?.name
              ? contactInfo.name.charAt(0).toUpperCase()
              : displayNum
              ? "#"
              : <User className="w-6 h-6 text-spruce-600" />}
          </div>

          {callStatus === "connected" && (
            <span className="absolute bottom-0 right-0 w-3.5 h-3.5 bg-emerald-500 border-2 border-pure-white rounded-full" />
          )}
        </div>

        {/* Contact Name & Details */}
        <div className="text-sm font-bold text-spruce-950 truncate max-w-[240px]">
          {contactInfo?.name || displayNum || "Enter phone number"}
        </div>

        {contactInfo?.companyName && (
          <div className="flex items-center gap-1 text-[11px] text-spruce-mist mt-0.5 truncate max-w-[220px]">
            <Building2 className="w-3 h-3 shrink-0" />
            <span className="truncate">{contactInfo.companyName}</span>
          </div>
        )}

        {/* Duration / Status Message */}
        <div className="mt-1.5">
          {callStatus === "connected" ? (
            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-[2px] border border-emerald-200">
              {formatTime(callDuration)}
            </span>
          ) : callStatus === "calling" ? (
            <span className="text-[11px] text-spruce-600 animate-pulse font-medium">
              {activeProvider === "exotel"
                ? "Calling your phone first... Answer to bridge lead"
                : "Establishing audio connection…"}
            </span>
          ) : callStatus === "ringing" ? (
            <span className="text-[11px] font-semibold text-amber-700 animate-pulse">
              {callDirection === "inbound" ? "Incoming call ringing…" : "Ringing recipient…"}
            </span>
          ) : callStatus === "ended" ? (
            <span className="text-[11px] font-semibold text-red-600">
              Call Disconnected
            </span>
          ) : (
            <span className="text-[11px] text-spruce-mist">
              Ready to dial E.164 number (+1...)
            </span>
          )}
        </div>
      </div>

      {/* Input Display (When Idle) */}
      {callStatus === "idle" && (
        <div className="px-4 pt-3 flex items-center justify-between gap-2">
          <input
            type="text"
            value={inputNumber}
            onChange={(e) => setInputNumber(e.target.value)}
            placeholder="+1 555 019 2834"
            className="w-full text-center text-base font-mono font-semibold text-spruce-950 tracking-wider bg-transparent outline-none focus:border-b focus:border-spruce-700 pb-1"
          />
          {inputNumber.length > 0 && (
            <button
              onClick={handleBackspace}
              className="p-1 text-spruce-mist hover:text-spruce-900 transition-colors"
              title="Backspace"
            >
              <Delete className="w-4 h-4" />
            </button>
          )}
        </div>
      )}

      {/* Toggle View: Keypad vs Call Notes */}
      {isCallActive && (
        <div className="flex border-b border-charcoal-100 text-[11px] font-semibold bg-charcoal-mist/20">
          <button
            onClick={() => {
              setShowKeypad(true);
              setShowNotes(false);
            }}
            className={`flex-1 py-1.5 text-center border-b-2 transition-colors ${
              showKeypad
                ? "border-spruce-900 text-spruce-950 bg-pure-white"
                : "border-transparent text-spruce-mist hover:text-spruce-800"
            }`}
          >
            DTMF Keypad
          </button>
          <button
            onClick={() => {
              setShowKeypad(false);
              setShowNotes(true);
            }}
            className={`flex-1 py-1.5 text-center border-b-2 transition-colors flex items-center justify-center gap-1 ${
              showNotes
                ? "border-spruce-900 text-spruce-950 bg-pure-white"
                : "border-transparent text-spruce-mist hover:text-spruce-800"
            }`}
          >
            <FileText className="w-3 h-3" />
            Call Notes
          </button>
        </div>
      )}

      {/* Call Notes Tab (During or After Call) */}
      {showNotes && isCallActive && (
        <div className="p-3 space-y-2">
          <textarea
            value={callNotes}
            onChange={(e) => setCallNotes(e.target.value)}
            placeholder="Type meeting summary, action items, or discussion points…"
            rows={5}
            className="w-full p-2 text-xs border border-charcoal-200 rounded-[2px] resize-none outline-none focus:border-spruce-700 text-spruce-900"
          />
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-spruce-mist">
              Saves directly to timeline log
            </span>
            <Button
              size="sm"
              onClick={handleSaveNotes}
              className="h-6 text-[11px] bg-spruce-900 text-pure-white gap-1"
            >
              {notesSaved ? <Check className="w-3 h-3 text-emerald-400" /> : null}
              {notesSaved ? "Saved!" : "Save Notes"}
            </Button>
          </div>
        </div>
      )}

      {/* Keypad Grid */}
      {(showKeypad || callStatus === "idle") && (
        <div className="p-3 grid grid-cols-3 gap-2">
          {DIALPAD_KEYS.map(({ digit, sub }) => (
            <button
              key={digit}
              onClick={() => handleKeyPress(digit)}
              className="flex flex-col items-center justify-center h-11 rounded-[3px] bg-charcoal-mist/40 hover:bg-charcoal-mist active:bg-charcoal-200 border border-charcoal-100 transition-all text-spruce-950 cursor-pointer shadow-2xs group"
            >
              <span className="text-base font-semibold leading-none group-active:scale-95">
                {digit}
              </span>
              {sub && (
                <span className="text-[8px] font-bold text-spruce-mist tracking-widest mt-0.5">
                  {sub}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Action Footer Controls */}
      <div className="p-3 border-t border-charcoal-100 bg-charcoal-mist/30 flex items-center justify-center gap-3">
        {/* Incoming Ringing State: Accept / Reject */}
        {callStatus === "ringing" && callDirection === "inbound" ? (
          <div className="flex items-center gap-4 w-full justify-center">
            <button
              onClick={rejectCall}
              className="flex items-center gap-1.5 px-4 py-2 rounded-[3px] bg-red-600 hover:bg-red-700 text-pure-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <PhoneOff className="w-4 h-4" />
              Decline
            </button>
            <button
              onClick={acceptCall}
              className="flex items-center gap-1.5 px-5 py-2 rounded-[3px] bg-emerald-600 hover:bg-emerald-700 text-pure-white text-xs font-semibold shadow-xs transition-colors animate-pulse cursor-pointer"
            >
              <PhoneCall className="w-4 h-4" />
              Answer
            </button>
          </div>
        ) : isCallActive ? (
          /* Active Call Controls */
          <div className="flex items-center justify-center gap-3 w-full">
            <button
              onClick={toggleMute}
              className={`p-2.5 rounded-full border transition-all cursor-pointer ${
                isMuted
                  ? "bg-amber-100 border-amber-300 text-amber-900 shadow-inner"
                  : "bg-pure-white border-charcoal-200 text-spruce-700 hover:bg-charcoal-mist"
              }`}
              title={isMuted ? "Unmute microphone" : "Mute microphone"}
            >
              {isMuted ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <button
              onClick={hangUp}
              className="flex items-center gap-1.5 px-5 py-2 rounded-[3px] bg-red-600 hover:bg-red-700 text-pure-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <PhoneOff className="w-4 h-4" />
              End Call
            </button>
          </div>
        ) : (
          /* Idle: Initiate Outbound Call Button */
          <button
            onClick={() => { if (canDial) makeCall(inputNumber); }}
            disabled={!canDial}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-[3px] bg-emerald-600 hover:bg-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed text-pure-white text-xs font-semibold shadow-xs transition-colors cursor-pointer"
          >
            <PhoneCall className="w-4 h-4" />
            {activeProvider === "exotel"
              ? "Call via My Phone (Exotel Bridge)"
              : "Place Call via Browser (Twilio)"}
          </button>
        )}
      </div>
    </div>
  );
};
