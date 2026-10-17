'use client';

import React, { useState, useEffect, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CheckCircle2,
  Clock,
  Copy,
  Check,
  ShieldCheck,
  Zap,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Smartphone,
  ChevronDown,
  Lock,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  CreatePaymentOrderResponse,
  checkOrderStatusService,
  verifyManualUtrService,
} from '@/services/billing/billing-service';

interface YoupiCheckoutModalProps {
  order: CreatePaymentOrderResponse | null;
  isOpen: boolean;
  onClose: () => void;
  onPaymentSuccess: () => void;
}

export function YoupiCheckoutModal({
  order,
  isOpen,
  onClose,
  onPaymentSuccess,
}: YoupiCheckoutModalProps) {
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [manualUtr, setManualUtr] = useState('');
  const [isSubmittingUtr, setIsSubmittingUtr] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [showUtrInput, setShowUtrInput] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Generate crisp high-resolution QR code whenever order or upiUri changes
  useEffect(() => {
    if (!order?.upiUri) return;

    QRCode.toDataURL(order.upiUri, {
      width: 320,
      margin: 1,
      color: {
        dark: '#09211c',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => {
        console.error('Failed to generate client QR code', err);
        // Fallback to high quality external encoder if local canvas fails
        setQrDataUrl(
          `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=4&data=${encodeURIComponent(
            order.upiUri,
          )}`,
        );
      });
  }, [order?.upiUri]);

  // Countdown timer
  useEffect(() => {
    if (!isOpen || !order || isSuccess) return;

    setTimeLeft(300);
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [isOpen, order, isSuccess]);

  // Automated bank observer polling
  useEffect(() => {
    if (!isOpen || !order || isSuccess) {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
      return;
    }

    pollIntervalRef.current = setInterval(async () => {
      try {
        setIsChecking(true);
        const res = await checkOrderStatusService(order.orderId);
        if (res.status === 'SUCCESS') {
          setIsSuccess(true);
          toast.success(`Payment verified! ${order.planName} is now active.`);
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          setTimeout(() => {
            onPaymentSuccess();
          }, 1500);
        }
      } catch {
        // fail silently during polling
      } finally {
        setIsChecking(false);
      }
    }, 3000);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [isOpen, order, isSuccess, onPaymentSuccess]);

  if (!order) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const targetVpa = order.merchantVpa || 'atharva.shashikant.karval@okicici';

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVpa(true);
    toast.success('UPI ID copied to clipboard!');
    setTimeout(() => setCopiedVpa(false), 2500);
  };

  const handleManualUtrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUtr.trim() || manualUtr.trim().length < 8) {
      toast.error('Please enter a valid 12-digit UPI reference number (UTR)');
      return;
    }

    try {
      setIsSubmittingUtr(true);
      const res = await verifyManualUtrService({
        orderId: order.orderId,
        utr: manualUtr.trim(),
      });

      if (res.success) {
        setIsSuccess(true);
        toast.success('Payment confirmed and subscription activated!');
        setTimeout(() => {
          onPaymentSuccess();
        }, 1200);
      }
    } catch {
      toast.error('Unable to verify UTR. Please check the 12 digits and try again.');
    } finally {
      setIsSubmittingUtr(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[490px] p-0 overflow-hidden border border-emerald-900/30 bg-[#081d19] text-white shadow-[0_25px_60px_-15px_rgba(0,0,0,0.7)] rounded-2xl focus:outline-none">
        {/* Top Header Card */}
        <div className="relative bg-gradient-to-b from-[#0e3029] via-[#0a241f] to-[#071916] px-6 pt-6 pb-5 border-b border-emerald-900/40">
          {/* Subtle Ambient Glow */}
          <div className="absolute top-0 right-1/4 -translate-y-1/2 w-48 h-32 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

          {/* Top Row: Brand & Countdown */}
          <div className="flex items-center justify-between mb-3 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-400/25 shadow-xs">
              <Zap className="size-3.5 text-emerald-400 fill-emerald-400" />
              <span>YOUPI Sovereign PG • 0% Surcharge</span>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-mono font-medium px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-800/40 text-amber-300 shadow-inner">
              <Clock className="size-3 text-amber-300 animate-pulse" />
              <span>{formattedTime}</span>
            </div>
          </div>

          {/* Heading & Big Price Display */}
          <div className="flex items-start justify-between gap-4 relative z-10">
            <div>
              <DialogTitle className="text-xl font-bold tracking-tight text-white">
                Upgrade to {order.planName}
              </DialogTitle>
              <DialogDescription className="text-xs text-emerald-200/80 mt-0.5">
                Scan with any UPI app on phone or tap to launch.
              </DialogDescription>
            </div>

            <div className="text-right shrink-0">
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-300 tracking-tight flex items-baseline justify-end gap-0.5">
                <span>₹{order.amountRupees}</span>
              </div>
              <span className="text-[10px] font-medium text-emerald-300/70 uppercase tracking-wider block">
                {order.billingCycle === 'YEARLY' ? 'Annual Plan • 2 Mo Free' : 'Monthly Plan'}
              </span>
            </div>
          </div>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 bg-[#081d19]">
          {isSuccess ? (
            /* Success State */
            <div className="text-center py-8 space-y-4">
              <div className="size-16 rounded-full bg-emerald-500/20 border border-emerald-400 text-emerald-300 flex items-center justify-center mx-auto shadow-[0_0_30px_rgba(16,185,129,0.3)] animate-bounce">
                <CheckCircle2 className="size-10" />
              </div>
              <h3 className="text-2xl font-bold text-white tracking-tight">Payment Verified!</h3>
              <p className="text-xs sm:text-sm text-emerald-200/90 max-w-sm mx-auto leading-relaxed">
                Your organization is now upgraded to <strong>{order.planName}</strong>. All team features and limits are instantly active.
              </p>
              <Button
                onClick={onPaymentSuccess}
                className="bg-emerald-500 hover:bg-emerald-400 text-spruce-950 font-bold px-7 py-2.5 rounded-full text-xs shadow-lg transition-transform hover:scale-105 cursor-pointer"
              >
                Enter Workspace <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </div>
          ) : (
            <>
              {/* QR Code Presentation Box */}
              <div className="bg-white rounded-2xl p-5 shadow-[0_12px_36px_rgba(0,0,0,0.35)] border border-white/20 text-spruce-950 flex flex-col items-center">
                {/* Apps Accepted Row */}
                <div className="w-full flex items-center justify-between pb-3 border-b border-charcoal-100/70 mb-3 text-[11px] font-semibold text-spruce-700">
                  <span className="flex items-center gap-1.5">
                    <span className="size-2 rounded-full bg-emerald-600 animate-ping" />
                    Scan with any UPI App
                  </span>
                  <div className="flex items-center gap-1.5 text-[10px] text-spruce-500 uppercase tracking-wider font-bold">
                    <span>GPay</span>
                    <span>•</span>
                    <span>PhonePe</span>
                    <span>•</span>
                    <span>Paytm</span>
                    <span>•</span>
                    <span>CRED</span>
                  </div>
                </div>

                {/* QR Code Frame with Viewfinder Accents */}
                <div className="relative p-2.5 bg-white rounded-xl shadow-inner border border-charcoal-200/80">
                  {/* Viewfinder Corners */}
                  <div className="absolute -top-1 -left-1 size-3.5 border-t-2 border-l-2 border-emerald-700 rounded-tl-sm pointer-events-none" />
                  <div className="absolute -top-1 -right-1 size-3.5 border-t-2 border-r-2 border-emerald-700 rounded-tr-sm pointer-events-none" />
                  <div className="absolute -bottom-1 -left-1 size-3.5 border-b-2 border-l-2 border-emerald-700 rounded-bl-sm pointer-events-none" />
                  <div className="absolute -bottom-1 -right-1 size-3.5 border-b-2 border-r-2 border-emerald-700 rounded-br-sm pointer-events-none" />

                  {qrDataUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={qrDataUrl}
                      alt="NPCI UPI QR Code"
                      width={220}
                      height={220}
                      className="rounded-lg object-contain block select-none"
                    />
                  ) : (
                    <div className="size-[220px] flex items-center justify-center bg-charcoal-50 rounded-lg">
                      <RefreshCw className="size-6 text-spruce-600 animate-spin" />
                    </div>
                  )}
                </div>

                {/* Verified VPA Pill */}
                <div className="mt-4 w-full flex items-center justify-between gap-2 p-2 bg-[#f4f1e8] rounded-xl border border-charcoal-200 text-xs">
                  <div className="flex items-center gap-1.5 min-w-0 pl-1">
                    <span className="text-[11px] text-spruce-500 font-medium shrink-0">UPI ID:</span>
                    <span className="font-mono font-bold text-spruce-950 truncate select-all text-[11.5px]">
                      {targetVpa}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyToClipboard(targetVpa)}
                    className="shrink-0 flex items-center gap-1 px-2.5 py-1 bg-white hover:bg-emerald-50 text-spruce-800 hover:text-emerald-800 rounded-lg border border-charcoal-200 text-[11px] font-semibold transition-all shadow-2xs active:scale-95 cursor-pointer"
                  >
                    {copiedVpa ? (
                      <>
                        <Check className="size-3 text-emerald-600" />
                        <span className="text-emerald-700">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3 text-spruce-600" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 1-Tap Launch on Mobile App */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-300/90 uppercase tracking-wider">
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="size-3.5 text-emerald-400" />
                    Or 1-Tap Launch on Mobile
                  </span>
                  <span className="text-[10px] text-emerald-400/60 font-normal lowercase">
                    (opens installed app)
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-gradient-to-b from-[#123830] to-[#0d2a24] border border-emerald-800/40 hover:border-emerald-400/60 hover:from-[#17463c] transition-all text-center group shadow-xs active:scale-95"
                  >
                    <span className="text-[11.5px] font-bold text-white group-hover:text-emerald-300 transition-colors">
                      PhonePe
                    </span>
                    <span className="text-[9.5px] text-emerald-400/80 font-medium">1-Tap Pay</span>
                  </a>

                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-gradient-to-b from-[#123830] to-[#0d2a24] border border-emerald-800/40 hover:border-emerald-400/60 hover:from-[#17463c] transition-all text-center group shadow-xs active:scale-95"
                  >
                    <span className="text-[11.5px] font-bold text-white group-hover:text-emerald-300 transition-colors">
                      Google Pay
                    </span>
                    <span className="text-[9.5px] text-emerald-400/80 font-medium">1-Tap Pay</span>
                  </a>

                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-gradient-to-b from-[#123830] to-[#0d2a24] border border-emerald-800/40 hover:border-emerald-400/60 hover:from-[#17463c] transition-all text-center group shadow-xs active:scale-95"
                  >
                    <span className="text-[11.5px] font-bold text-white group-hover:text-emerald-300 transition-colors">
                      Paytm
                    </span>
                    <span className="text-[9.5px] text-emerald-400/80 font-medium">1-Tap Pay</span>
                  </a>

                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2.5 px-1.5 rounded-xl bg-gradient-to-b from-[#123830] to-[#0d2a24] border border-emerald-800/40 hover:border-emerald-400/60 hover:from-[#17463c] transition-all text-center group shadow-xs active:scale-95"
                  >
                    <span className="text-[11.5px] font-bold text-white group-hover:text-emerald-300 transition-colors">
                      CRED
                    </span>
                    <span className="text-[9.5px] text-emerald-400/80 font-medium">1-Tap Pay</span>
                  </a>
                </div>
              </div>

              {/* Observer Live Status Radar */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-950/60 border border-emerald-800/50 text-xs shadow-inner">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex size-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full size-2.5 bg-emerald-500 shadow-[0_0_8px_#10b981]" />
                  </span>
                  <span className="text-emerald-200 text-xs font-medium">
                    {isChecking ? 'Verifying with bank...' : 'Listening for instant bank credit...'}
                  </span>
                </div>

                <span className="text-[10px] text-emerald-400/70 font-mono tracking-wider font-semibold">
                  {order.orderId.split('-').slice(0, 3).join('-')}
                </span>
              </div>

              {/* Manual 12-digit UTR Verification Accordion */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setShowUtrInput(!showUtrInput)}
                  className="w-full flex items-center justify-between py-2 text-xs font-semibold text-emerald-300/80 hover:text-emerald-200 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="size-3.5 text-amber-400" />
                    Paid from bank app? Enter 12-Digit UTR Reference
                  </span>
                  <ChevronDown
                    className={`size-3.5 text-emerald-400 transition-transform ${
                      showUtrInput ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showUtrInput && (
                  <form
                    onSubmit={handleManualUtrSubmit}
                    className="mt-2 p-3 bg-[#0d2a24] rounded-xl border border-emerald-800/60 space-y-2 animate-in fade-in duration-200"
                  >
                    <p className="text-[11px] text-emerald-200/80 leading-relaxed">
                      Enter the 12-digit UPI Transaction ID / UTR shown on your bank receipt or SMS for instant manual unlock:
                    </p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g. 429381729481 (12 digits)"
                        value={manualUtr}
                        onChange={(e) => setManualUtr(e.target.value)}
                        className="text-xs h-9 bg-[#071916] border-emerald-700/60 text-white font-mono placeholder:text-emerald-700/60 focus:border-emerald-400 rounded-lg"
                      />
                      <Button
                        type="submit"
                        disabled={isSubmittingUtr || !manualUtr.trim()}
                        className="h-9 px-4 bg-emerald-500 hover:bg-emerald-400 text-spruce-950 font-bold text-xs whitespace-nowrap shrink-0 rounded-lg shadow-sm cursor-pointer transition-all disabled:opacity-50"
                      >
                        {isSubmittingUtr ? 'Verifying...' : 'Activate'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>

              {/* Trust Badge Footer */}
              <div className="pt-2 border-t border-emerald-900/30 flex items-center justify-center gap-3 text-[10px] text-emerald-400/60 font-medium">
                <span className="flex items-center gap-1">
                  <Lock className="size-3 text-emerald-500" />
                  NPCI 256-bit Encrypted
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="size-3 text-emerald-500" />
                  Bank-to-Bank Rails
                </span>
                <span>•</span>
                <span>GST Compliant</span>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
