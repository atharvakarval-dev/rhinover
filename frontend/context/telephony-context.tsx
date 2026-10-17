"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  useCallback,
} from "react";
import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";

export interface ContactInfo {
  name: string;
  type?: "lead" | "contact" | "deal" | "unknown";
  id?: number;
  phone?: string;
  companyName?: string;
}

export type CallDirection = "inbound" | "outbound" | null;
export type CallStatus = "idle" | "calling" | "ringing" | "connected" | "ended";
export type DeviceState = "offline" | "ready" | "error" | "unsupported";

export type TelephonyProviderType = "twilio" | "exotel";

export interface TelephonyContextType {
  deviceState: DeviceState;
  callStatus: CallStatus;
  callDirection: CallDirection;
  currentNumber: string;
  contactInfo: ContactInfo | null;
  callDuration: number;
  isMuted: boolean;
  isDialerOpen: boolean;
  isMinimized: boolean;
  callSid: string | null;
  callNotes: string;
  isConfigured: boolean;
  isTwilioConfigured: boolean;
  isExotelConfigured: boolean;
  activeProvider: TelephonyProviderType;
  setActiveProvider: (provider: TelephonyProviderType) => void;
  makeCall: (number: string, contact?: ContactInfo, forceProvider?: TelephonyProviderType) => Promise<void>;
  makeExotelCall: (number: string, contact?: ContactInfo) => Promise<void>;
  hangUp: () => void;
  acceptCall: () => void;
  rejectCall: () => void;
  toggleMute: () => void;
  sendDigits: (digits: string) => void;
  setCallNotes: (notes: string) => void;
  saveCallNotes: () => Promise<void>;
  openDialer: (initialNumber?: string, contact?: ContactInfo, preferredProvider?: TelephonyProviderType) => void;
  closeDialer: () => void;
  toggleMinimize: () => void;
}

const TelephonyContext = createContext<TelephonyContextType | null>(null);

export const TelephonyProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [deviceState, setDeviceState] = useState<DeviceState>("offline");
  const [callStatus, setCallStatus] = useState<CallStatus>("idle");
  const [callDirection, setCallDirection] = useState<CallDirection>(null);
  const [currentNumber, setCurrentNumber] = useState("");
  const [contactInfo, setContactInfo] = useState<ContactInfo | null>(null);
  const [callDuration, setCallDuration] = useState(0);
  const [isMuted, setIsMuted] = useState(false);
  const [isDialerOpen, setIsDialerOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [callSid, setCallSid] = useState<string | null>(null);
  const [callNotes, setCallNotes] = useState("");
  const [isTwilioConfigured, setIsTwilioConfigured] = useState(false);
  const [isExotelConfigured, setIsExotelConfigured] = useState(false);
  const [activeProvider, setActiveProvider] = useState<TelephonyProviderType>("twilio");

  const deviceRef = useRef<any>(null);
  const activeCallRef = useRef<any>(null);
  const durationTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Clear timer
  const stopTimer = () => {
    if (durationTimerRef.current) {
      clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
  };

  // Start duration count-up
  const startTimer = () => {
    stopTimer();
    setCallDuration(0);
    durationTimerRef.current = setInterval(() => {
      setCallDuration((d) => d + 1);
    }, 1000);
  };

  // Fetch Exotel configuration status
  const checkExotel = useCallback(async () => {
    try {
      const res = await api.get<{ enabled?: boolean; isConfigured?: boolean }>("/telephony/exotel/settings");
      const configured = Boolean(res.data?.enabled && res.data?.isConfigured);
      setIsExotelConfigured(configured);
      return configured;
    } catch (_) {
      setIsExotelConfigured(false);
      return false;
    }
  }, []);

  // Initialize Twilio WebRTC Device
  const initDevice = useCallback(async () => {
    if (typeof window === "undefined") return;

    // Check Exotel status in parallel
    const exotelReadyPromise = checkExotel();

    try {
      // 1. Fetch WebRTC access token from backend
      const res = await api.post<{
        token: string;
        identity: string;
        callerId: string | null;
        recordCalls: boolean;
      }>("/telephony/token");

      const { token } = res.data;
      if (!token) {
        setIsTwilioConfigured(false);
        setDeviceState("offline");
        const exotelReady = await exotelReadyPromise;
        if (exotelReady) {
          setActiveProvider("exotel");
        }
        return;
      }

      setIsTwilioConfigured(true);

      // Dynamically load Twilio Voice SDK
      const { Device } = await import("@twilio/voice-sdk");

      // Destroy previous device if any
      if (deviceRef.current) {
        try {
          deviceRef.current.destroy();
        } catch (_) {}
      }

      const device = new Device(token, {
        appName: "RhinoverCRM",
        closeProtection: true,
      });

      device.on("registered", () => {
        setDeviceState("ready");
      });

      device.on("unregistered", () => {
        setDeviceState("offline");
      });

      device.on("error", (error: any) => {
        console.warn("Twilio.Device Error:", error);
        setDeviceState("error");
      });

      device.on("tokenWillExpire", async () => {
        try {
          const refresh = await api.post<{ token: string }>("/telephony/token");
          if (refresh.data.token) {
            device.updateToken(refresh.data.token);
          }
        } catch (_) {}
      });

      // Handle incoming PSTN calls forwarded to browser
      device.on("incoming", (call: any) => {
        activeCallRef.current = call;
        const fromNumber = call.parameters?.From || "Unknown Caller";
        setCurrentNumber(fromNumber);
        setActiveProvider("twilio");
        setCallDirection("inbound");
        setCallStatus("ringing");
        setIsDialerOpen(true);
        setIsMinimized(false);
        setCallSid(call.parameters?.CallSid || null);

        // Fetch contact details from backend
        api
          .get<{ lead: any; contact: any }>(
            `/telephony/lookup?phone=${encodeURIComponent(fromNumber)}`,
          )
          .then((lookupRes) => {
            if (lookupRes.data.lead) {
              setContactInfo({
                name: lookupRes.data.lead.leadName,
                type: "lead",
                id: lookupRes.data.lead.id,
                companyName: lookupRes.data.lead.companyName,
                phone: fromNumber,
              });
            } else if (lookupRes.data.contact) {
              setContactInfo({
                name: `${lookupRes.data.contact.firstName} ${lookupRes.data.contact.lastName || ""}`.trim(),
                type: "contact",
                id: lookupRes.data.contact.id,
                companyName: lookupRes.data.contact.companyName,
                phone: fromNumber,
              });
            } else {
              setContactInfo({ name: fromNumber, type: "unknown", phone: fromNumber });
            }
          })
          .catch(() => {
            setContactInfo({ name: fromNumber, type: "unknown", phone: fromNumber });
          });

        call.on("cancel", () => {
          stopTimer();
          setCallStatus("ended");
          setTimeout(() => {
            setCallStatus("idle");
            setCallDirection(null);
          }, 2000);
        });

        call.on("disconnect", () => {
          stopTimer();
          setCallStatus("ended");
          setTimeout(() => {
            setCallStatus("idle");
            setCallDirection(null);
          }, 2000);
        });

        call.on("reject", () => {
          stopTimer();
          setCallStatus("ended");
          setTimeout(() => {
            setCallStatus("idle");
            setCallDirection(null);
          }, 2000);
        });
      });

      await device.register();
      deviceRef.current = device;
    } catch (err: any) {
      setIsTwilioConfigured(false);
      setDeviceState("offline");
      const exotelReady = await exotelReadyPromise;
      if (exotelReady) {
        setActiveProvider("exotel");
      }
    }
  }, [checkExotel]);

  useEffect(() => {
    initDevice();
    return () => {
      stopTimer();
      if (deviceRef.current) {
        try {
          deviceRef.current.destroy();
        } catch (_) {}
      }
    };
  }, [initDevice]);

  // Make Exotel Cellular Bridge Call
  const makeExotelCall = async (number: string, contact?: ContactInfo) => {
    if (!number || !number.trim()) {
      toast.error("Please enter a valid phone number to call");
      return;
    }

    const cleanNumber = number.trim();
    setCurrentNumber(cleanNumber);
    if (contact) setContactInfo(contact);
    else setContactInfo({ name: cleanNumber, phone: cleanNumber, type: "unknown" });

    setActiveProvider("exotel");
    setIsDialerOpen(true);
    setIsMinimized(false);
    setCallDirection("outbound");
    setCallStatus("calling");
    setCallNotes("");
    setIsMuted(false);

    try {
      const payload: Record<string, any> = {
        toNumber: cleanNumber,
      };
      if (contact?.type === "lead" && contact.id) payload.leadId = contact.id;
      if (contact?.type === "deal" && contact.id) payload.dealId = contact.id;
      if (contact?.type === "contact" && contact.id) payload.contactId = contact.id;

      const res = await api.post<{ message: string; callSid: string }>("/telephony/exotel/call", payload);

      setCallSid(res.data.callSid);
      setCallStatus("connected");
      startTimer();
      toast.success(res.data.message || "Exotel is dialing your phone. Answer to connect to the lead!");
    } catch (err: any) {
      stopTimer();
      setCallStatus("ended");
      toast.error(err?.response?.data?.message || err?.message || "Exotel call failed to connect");
      setTimeout(() => {
        setCallStatus("idle");
      }, 3000);
    }
  };

  // Make Outbound Call (Smart Provider Routing)
  const makeCall = async (
    number: string,
    contact?: ContactInfo,
    forceProvider?: TelephonyProviderType,
  ) => {
    if (!number || !number.trim()) {
      toast.error("Please enter a valid phone number to call");
      return;
    }

    // Determine target provider
    const targetProvider: TelephonyProviderType =
      forceProvider ||
      (activeProvider === "exotel" || (!isTwilioConfigured && isExotelConfigured)
        ? "exotel"
        : "twilio");

    if (targetProvider === "exotel") {
      return makeExotelCall(number, contact);
    }

    // Twilio WebRTC Call
    setActiveProvider("twilio");
    const cleanNumber = number.trim();
    setCurrentNumber(cleanNumber);
    if (contact) setContactInfo(contact);
    else setContactInfo({ name: cleanNumber, phone: cleanNumber, type: "unknown" });

    setIsDialerOpen(true);
    setIsMinimized(false);
    setCallDirection("outbound");
    setCallStatus("calling");
    setCallNotes("");
    setIsMuted(false);

    try {
      if (!deviceRef.current || deviceState !== "ready") {
        await initDevice();
      }

      if (!deviceRef.current) {
        if (isExotelConfigured) {
          toast.info("Browser VoIP offline. Switching to Exotel mobile bridge...");
          return makeExotelCall(number, contact);
        }
        toast.error("No telephony provider ready. Please check Twilio or Exotel settings.");
        setCallStatus("idle");
        return;
      }

      const call = await deviceRef.current.connect({
        params: {
          To: cleanNumber,
        },
      });

      activeCallRef.current = call;
      setCallSid(call.parameters?.CallSid || null);

      call.on("ringing", () => {
        setCallStatus("ringing");
      });

      call.on("accept", () => {
        setCallStatus("connected");
        setCallSid(call.parameters?.CallSid || null);
        startTimer();
      });

      call.on("disconnect", () => {
        stopTimer();
        setCallStatus("ended");
        toast.info("Call disconnected");
        setTimeout(() => {
          setCallStatus("idle");
          setCallDirection(null);
        }, 3000);
      });

      call.on("error", (err: any) => {
        stopTimer();
        setCallStatus("ended");
        toast.error(`Call failed: ${err.message || "Network error"}`);
        setTimeout(() => {
          setCallStatus("idle");
          setCallDirection(null);
        }, 3000);
      });
    } catch (err: any) {
      stopTimer();
      setCallStatus("ended");
      toast.error(err?.message || "Could not initiate call");
      setTimeout(() => {
        setCallStatus("idle");
      }, 3000);
    }
  };

  // Accept Inbound Call
  const acceptCall = () => {
    if (activeCallRef.current) {
      activeCallRef.current.accept();
      setCallStatus("connected");
      startTimer();
    }
  };

  // Reject Inbound Call
  const rejectCall = () => {
    if (activeCallRef.current) {
      activeCallRef.current.reject();
      stopTimer();
      setCallStatus("ended");
      setTimeout(() => {
        setCallStatus("idle");
        setCallDirection(null);
      }, 1500);
    }
  };

  // Hang Up Active Call
  const hangUp = () => {
    if (activeCallRef.current) {
      activeCallRef.current.disconnect();
    } else if (deviceRef.current) {
      deviceRef.current.disconnectAll();
    }
    stopTimer();
    setCallStatus("ended");
    setTimeout(() => {
      setCallStatus("idle");
      setCallDirection(null);
    }, 2000);
  };

  // Toggle Mute
  const toggleMute = () => {
    if (!activeCallRef.current) return;
    const next = !isMuted;
    activeCallRef.current.mute(next);
    setIsMuted(next);
  };

  // Send DTMF Digits
  const sendDigits = (digits: string) => {
    if (activeCallRef.current) {
      activeCallRef.current.sendDigits(digits);
    }
  };

  // Save Call Notes to CallLog
  const saveCallNotes = async () => {
    if (!callSid || !callNotes.trim()) return;
    try {
      await api.patch(`/telephony/calls/${callSid}/notes`, {
        notes: callNotes.trim(),
      });
      toast.success("Call notes saved to activity timeline");
    } catch (_) {
      toast.error("Failed to save call notes");
    }
  };

  const openDialer = (
    initialNumber?: string,
    contact?: ContactInfo,
    preferredProvider?: TelephonyProviderType,
  ) => {
    if (initialNumber) setCurrentNumber(initialNumber);
    if (contact) setContactInfo(contact);
    if (preferredProvider) setActiveProvider(preferredProvider);
    setIsDialerOpen(true);
    setIsMinimized(false);
  };

  const closeDialer = () => {
    if (callStatus === "connected" || callStatus === "calling" || callStatus === "ringing") {
      setIsMinimized(true);
    } else {
      setIsDialerOpen(false);
    }
  };

  const toggleMinimize = () => {
    setIsMinimized((m) => !m);
  };

  const isConfigured = isTwilioConfigured || isExotelConfigured;

  return (
    <TelephonyContext.Provider
      value={{
        deviceState,
        callStatus,
        callDirection,
        currentNumber,
        contactInfo,
        callDuration,
        isMuted,
        isDialerOpen,
        isMinimized,
        callSid,
        callNotes,
        isConfigured,
        isTwilioConfigured,
        isExotelConfigured,
        activeProvider,
        setActiveProvider,
        makeCall,
        makeExotelCall,
        hangUp,
        acceptCall,
        rejectCall,
        toggleMute,
        sendDigits,
        setCallNotes,
        saveCallNotes,
        openDialer,
        closeDialer,
        toggleMinimize,
      }}
    >
      {children}
    </TelephonyContext.Provider>
  );
};

export const useTelephony = () => {
  const context = useContext(TelephonyContext);
  if (!context) {
    throw new Error("useTelephony must be used within a TelephonyProvider");
  }
  return context;
};
