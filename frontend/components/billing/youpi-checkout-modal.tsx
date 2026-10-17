'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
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
  X,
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

  // Generate crisp client-side QR code
  useEffect(() => {
    if (!order?.upiUri) return;

    QRCode.toDataURL(order.upiUri, {
      width: 240,
      margin: 1,
      color: {
        dark: '#08231d',
        light: '#ffffff',
      },
      errorCorrectionLevel: 'H',
    })
      .then((url) => setQrDataUrl(url))
      .catch((err) => {
        console.error('Failed to generate client QR code', err);
        setQrDataUrl(
          `https://api.qrserver.com/v1/create-qr-code/?size=250x250&margin=2&data=${encodeURIComponent(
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

    const pollStatus = async () => {
      try {
        setIsChecking(true);
        const status = await checkOrderStatusService(order.orderId);
        if (status.status === 'PAID') {
          setIsSuccess(true);
          toast.success('Payment verified! Workspace upgraded.');
          if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
          setTimeout(() => {
            onPaymentSuccess();
          }, 1500);
        }
      } catch {
        // silent fail during background poll
      } finally {
        setIsChecking(false);
      }
    };

    pollIntervalRef.current = setInterval(pollStatus, 4000);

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
      <DialogContent
        showCloseButton={false}
        style={{ transform: 'translate(-50%, -50%)' }}
        className="sm:max-w-[480px] w-[95vw] max-h-[88vh] flex flex-col p-0 overflow-hidden bg-[#fffdfa] text-spruce-950 border border-charcoal-200 shadow-[0_20px_70px_rgba(0,0,0,0.25)] rounded-2xl focus:outline-none relative z-[100]"
      >
        {/* Rhinover Header */}
        <div className="shrink-0 bg-gradient-to-r from-[#123e34] via-[#0e3029] to-[#08221c] text-white px-5 pt-4 pb-4 border-b border-emerald-900/40 relative">
          {/* Top row: Brand Logo + Countdown + Close */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2.5">
              <div className="size-7 rounded-[4px] bg-[#0b363b] border border-[#a1c2c6]/30 flex items-center justify-center p-1 shadow-xs">
                <Image
                  src="/logos/app-icon.png"
                  alt="Rhinover"
                  width={18}
                  height={18}
                  className="object-contain"
                />
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-bold tracking-tight text-white flex items-center gap-1.5">
                  Rhinover CRM
                  <span className="text-[9px] font-semibold bg-emerald-500/20 text-emerald-300 px-1.5 py-0.2 rounded border border-emerald-400/30 uppercase tracking-wider">
                    Sovereign UPI
                  </span>
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1.5 text-xs font-mono font-semibold px-2 py-0.5 rounded-full bg-black/40 border border-emerald-600/40 text-amber-300 shadow-inner">
                <Clock className="size-3 text-amber-300 animate-pulse" />
                <span>{formattedTime}</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="size-7 rounded-full bg-black/30 hover:bg-black/60 border border-white/20 text-white transition-colors flex items-center justify-center cursor-pointer"
                title="Close"
              >
                <X className="size-3.5" />
              </button>
            </div>
          </div>

          {/* Heading & Amount Display */}
          <div className="flex items-start justify-between gap-3 mt-1">
            <div>
              <DialogTitle className="text-lg sm:text-xl font-extrabold tracking-tight text-white">
                Upgrade to {order.planName}
              </DialogTitle>
              <DialogDescription className="text-xs text-emerald-200/90 mt-0.5">
                Scan with any Indian UPI app or launch directly on mobile.
              </DialogDescription>
            </div>

            <div className="text-right shrink-0">
              <div className="text-2xl font-black text-emerald-300 tracking-tight flex items-baseline justify-end gap-0.5">
                <span>₹{order.amountRupees}</span>
              </div>
              <span className="text-[10px] font-semibold text-emerald-200/80 uppercase tracking-wider block">
                {order.billingCycle === 'YEARLY' ? 'Annual • 2 Mo Free' : 'Monthly Plan'}
              </span>
            </div>
          </div>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#fffdfa] relative overscroll-contain">
          {isSuccess ? (
            /* Success State */
            <div className="text-center py-8 space-y-3">
              <div className="size-16 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-700 flex items-center justify-center mx-auto shadow-sm animate-bounce">
                <CheckCircle2 className="size-9" />
              </div>
              <h3 className="text-xl font-bold text-spruce-900 tracking-tight">Payment Verified!</h3>
              <p className="text-xs text-spruce-600 max-w-sm mx-auto leading-relaxed">
                Your organization is upgraded to <strong>{order.planName}</strong>. All team limits and features are active immediately.
              </p>
              <Button
                onClick={onPaymentSuccess}
                className="bg-[#123e34] hover:bg-[#1a5547] text-white font-bold px-6 py-2 rounded-lg text-xs shadow-md transition-transform hover:scale-105 cursor-pointer"
              >
                Enter Workspace <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </div>
          ) : (
            <>
              {/* QR Code Presentation Box */}
              <div className="bg-white rounded-xl p-4 shadow-sm border border-charcoal-200 flex flex-col items-center">
                {/* Apps Header Row */}
                <div className="w-full flex items-center justify-between pb-2.5 border-b border-charcoal-100 mb-2.5 text-xs font-semibold text-spruce-700">
                  <span className="flex items-center gap-1.5 text-emerald-700 font-bold">
                    <span className="size-2 rounded-full bg-emerald-600 animate-ping" />
                    Scan with any UPI App
                  </span>
                  <div className="flex items-center gap-1 text-[10px] uppercase font-bold text-spruce-500">
                    <span>GPay</span>
                    <span>•</span>
                    <span>PhonePe</span>
                    <span>•</span>
                    <span>Paytm</span>
                    <span>•</span>
                    <span>CRED</span>
                  </div>
                </div>

                {/* QR Code Frame */}
                <div className="relative p-2.5 bg-[#fbf9f4] rounded-xl border border-charcoal-200">
                  <div className="absolute -top-1 -left-1 size-3.5 border-t-2 border-l-2 border-emerald-600 rounded-tl-sm pointer-events-none" />
                  <div className="absolute -top-1 -right-1 size-3.5 border-t-2 border-r-2 border-emerald-600 rounded-tr-sm pointer-events-none" />
                  <div className="absolute -bottom-1 -left-1 size-3.5 border-b-2 border-l-2 border-emerald-600 rounded-bl-sm pointer-events-none" />
                  <div className="absolute -bottom-1 -right-1 size-3.5 border-b-2 border-r-2 border-emerald-600 rounded-br-sm pointer-events-none" />

                  {qrDataUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={qrDataUrl}
                      alt="NPCI UPI QR Code"
                      width={190}
                      height={190}
                      className="rounded-lg object-contain block select-none mx-auto"
                    />
                  ) : (
                    <div className="size-[190px] flex items-center justify-center bg-gray-50 rounded-lg">
                      <RefreshCw className="size-6 text-emerald-800 animate-spin" />
                    </div>
                  )}
                </div>

                {/* Verified VPA Pill */}
                <div className="mt-3.5 w-full flex items-center justify-between gap-2 p-2.5 rounded-lg border border-charcoal-200 bg-[#f7f5ee]">
                  <div className="flex items-center gap-1.5 min-w-0 pl-1">
                    <span className="text-[10.5px] font-bold uppercase tracking-wider text-spruce-500 shrink-0">
                      UPI ID:
                    </span>
                    <span className="font-mono font-bold truncate select-all text-xs text-spruce-900">
                      {targetVpa}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => copyToClipboard(targetVpa)}
                    className="shrink-0 flex items-center gap-1 px-3 py-1 rounded-md text-xs font-bold transition-all shadow-xs active:scale-95 cursor-pointer bg-[#123e34] hover:bg-[#1a5547] text-white"
                  >
                    {copiedVpa ? (
                      <>
                        <Check className="size-3 text-emerald-300" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="size-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* 1-Tap Launch on Mobile */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-spruce-700">
                  <span className="flex items-center gap-1.5">
                    <Smartphone className="size-3.5 text-emerald-700" />
                    Or 1-Tap Launch on Mobile
                  </span>
                  <span className="text-[10px] text-spruce-500 font-normal">
                    (opens your installed app)
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2 px-1.5 rounded-lg bg-white border border-charcoal-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-all text-center group shadow-2xs active:scale-95"
                  >
                    <span className="text-xs font-bold text-spruce-900 group-hover:text-emerald-800 transition-colors">
                      PhonePe
                    </span>
                    <span className="text-[9.5px] text-emerald-700 font-medium">1-Tap</span>
                  </a>

                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2 px-1.5 rounded-lg bg-white border border-charcoal-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-all text-center group shadow-2xs active:scale-95"
                  >
                    <span className="text-xs font-bold text-spruce-900 group-hover:text-emerald-800 transition-colors">
                      Google Pay
                    </span>
                    <span className="text-[9.5px] text-emerald-700 font-medium">1-Tap</span>
                  </a>

                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2 px-1.5 rounded-lg bg-white border border-charcoal-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-all text-center group shadow-2xs active:scale-95"
                  >
                    <span className="text-xs font-bold text-spruce-900 group-hover:text-emerald-800 transition-colors">
                      Paytm
                    </span>
                    <span className="text-[9.5px] text-emerald-700 font-medium">1-Tap</span>
                  </a>

                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center py-2 px-1.5 rounded-lg bg-white border border-charcoal-200 hover:border-emerald-600 hover:bg-emerald-50/50 transition-all text-center group shadow-2xs active:scale-95"
                  >
                    <span className="text-xs font-bold text-spruce-900 group-hover:text-emerald-800 transition-colors">
                      CRED
                    </span>
                    <span className="text-[9.5px] text-emerald-700 font-medium">1-Tap</span>
                  </a>
                </div>
              </div>

              {/* Observer Status Radar */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-[#f4f1e8] border border-charcoal-200 text-xs">
                <div className="flex items-center gap-2">
                  <span className="relative flex size-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-600 opacity-75" />
                    <span className="relative inline-flex rounded-full size-2 bg-emerald-600 shadow-[0_0_8px_#10b981]" />
                  </span>
                  <span className="text-spruce-800 text-[11px] font-semibold">
                    {isChecking ? 'Verifying with bank...' : 'Listening for instant bank credit...'}
                  </span>
                </div>

                <span className="text-[10px] text-spruce-500 font-mono tracking-wider font-bold">
                  {order.orderId.split('-').slice(0, 3).join('-')}
                </span>
              </div>

              {/* Manual 12-digit UTR Verification Accordion */}
              <div className="pt-0.5">
                <button
                  type="button"
                  onClick={() => setShowUtrInput(!showUtrInput)}
                  className="w-full flex items-center justify-between py-1.5 text-xs font-semibold text-spruce-700 hover:text-spruce-900 transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <AlertCircle className="size-3.5 text-amber-600" />
                    Paid from bank app? Enter 12-Digit UTR
                  </span>
                  <ChevronDown
                    className={`size-3.5 text-spruce-600 transition-transform ${
                      showUtrInput ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {showUtrInput && (
                  <form
                    onSubmit={handleManualUtrSubmit}
                    className="mt-1.5 p-3 bg-white rounded-lg border border-charcoal-200 space-y-2 animate-in fade-in duration-200 shadow-xs"
                  >
                    <p className="text-[11px] text-spruce-600 leading-relaxed">
                      Enter the 12-digit UPI Transaction ID / UTR shown on your bank receipt or SMS:
                    </p>
                    <div className="flex gap-2">
                      <Input
                        placeholder="e.g. 429381729481 (12 digits)"
                        value={manualUtr}
                        onChange={(e) => setManualUtr(e.target.value)}
                        className="text-xs h-9 bg-[#fbf9f4] border-charcoal-200 text-spruce-900 font-mono placeholder:text-spruce-400 focus:border-emerald-600 rounded-md"
                      />
                      <Button
                        type="submit"
                        disabled={isSubmittingUtr || !manualUtr.trim()}
                        className="h-9 px-4 bg-[#123e34] hover:bg-[#1a5547] text-white font-bold text-xs whitespace-nowrap shrink-0 rounded-md shadow-sm cursor-pointer transition-all disabled:opacity-50"
                      >
                        {isSubmittingUtr ? 'Verifying...' : 'Activate'}
                      </Button>
                    </div>
                  </form>
                )}
              </div>

              {/* Trust Footer */}
              <div className="pt-2 border-t border-charcoal-100 flex items-center justify-center gap-3 text-[10px] text-spruce-500 font-medium">
                <span className="flex items-center gap-1">
                  <Lock className="size-3 text-emerald-700" />
                  NPCI 256-bit Encrypted
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <ShieldCheck className="size-3 text-emerald-700" />
                  Direct Bank Rails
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
