'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  ShieldCheck,
  Zap,
  Sparkles,
  ArrowRight,
  RefreshCw,
  AlertCircle,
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
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes (300 seconds)
  const [copiedVpa, setCopiedVpa] = useState(false);
  const [manualUtr, setManualUtr] = useState('');
  const [isSubmittingUtr, setIsSubmittingUtr] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const pollIntervalRef = useRef<NodeJS.Timeout | null>(null);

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

  // Automated observer polling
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
          }, 1800);
        }
      } catch {
        // fail silently during polling
      } finally {
        setIsChecking(false);
      }
    }, 3500);

    return () => {
      if (pollIntervalRef.current) clearInterval(pollIntervalRef.current);
    };
  }, [isOpen, order, isSuccess, onPaymentSuccess]);

  if (!order) return null;

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedVpa(true);
    toast.success('Copied to clipboard');
    setTimeout(() => setCopiedVpa(false), 2000);
  };

  const handleManualUtrSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualUtr.trim() || manualUtr.trim().length < 8) {
      toast.error('Please enter a valid 12-digit UTR reference number');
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
        }, 1500);
      }
    } catch {
      toast.error('Unable to verify UTR. Please check the reference number and try again.');
    } finally {
      setIsSubmittingUtr(false);
    }
  };

  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=260x260&margin=8&data=${encodeURIComponent(
    order.upiUri,
  )}`;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[480px] p-0 overflow-hidden border border-spruce-700/30 bg-[#fffdfa] shadow-2xl rounded-sm">
        {/* Modal Header */}
        <div className="bg-[#123e34] px-6 py-5 text-white relative">
          <div className="flex items-center justify-between mb-1">
            <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10.5px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
              <Zap className="size-3 text-emerald-400" />
              YOUPI PG • 0% Gateway Fees
            </div>
            <div className="flex items-center gap-1.5 text-xs text-spruce-200 font-mono bg-spruce-900/60 px-2.5 py-1 rounded-sm border border-spruce-700/40">
              <Clock className="size-3.5 text-amber-300" />
              <span>{formattedTime}</span>
            </div>
          </div>
          <DialogTitle className="text-xl font-medium tracking-tight text-white flex items-center justify-between">
            <span>Upgrade to {order.planName}</span>
            <span className="text-xl font-bold text-emerald-300">₹{order.amountRupees}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-spruce-200 mt-1 font-normal">
            Direct-to-bank settlement via standard Indian UPI rails.
          </DialogDescription>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {isSuccess ? (
            <div className="text-center py-8 space-y-4">
              <div className="size-16 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="size-9" />
              </div>
              <h3 className="text-xl font-semibold text-spruce-900">Payment Confirmed!</h3>
              <p className="text-sm text-spruce-600 max-w-sm mx-auto">
                Your workspace has been upgraded to <strong>{order.planName}</strong> with all limits and features unlocked.
              </p>
              <Button
                onClick={onPaymentSuccess}
                className="bg-[#123e34] hover:bg-[#1a5547] text-white px-6 py-2 rounded-sm text-sm"
              >
                Go to Workspace <ArrowRight className="size-4 ml-1.5" />
              </Button>
            </div>
          ) : (
            <div className="space-y-5">
              {/* QR Code Container */}
              <div className="flex flex-col items-center justify-center p-4 bg-white rounded-sm border border-charcoal-100 shadow-2xs">
                <div className="relative group p-1 bg-white border border-charcoal-100/80 rounded-sm">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={qrImageUrl}
                    alt="UPI Payment QR"
                    width={210}
                    height={210}
                    className="rounded-sm"
                  />
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity bg-black/5 rounded-sm">
                    <span className="bg-white/90 text-[10px] font-semibold text-spruce-800 px-2 py-1 rounded shadow-xs">
                      Scan with any UPI App
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 mt-3 text-xs text-spruce-600 font-medium">
                  <span>Pay to VPA:</span>
                  <code className="bg-[#f5f2e9] text-spruce-900 px-2 py-0.5 rounded text-[11px] font-mono font-semibold">
                    {order.merchantVpa}
                  </code>
                  <button
                    type="button"
                    onClick={() => copyToClipboard(order.merchantVpa)}
                    className="text-spruce-700 hover:text-spruce-950 p-1 hover:bg-[#eae6db] rounded transition-colors"
                    title="Copy UPI ID"
                  >
                    <Copy className="size-3.5" />
                  </button>
                </div>
              </div>

              {/* 1-Tap Mobile Intent Deep Links */}
              <div>
                <p className="text-[11px] uppercase tracking-wider font-semibold text-spruce-600 mb-2 text-center">
                  Or 1-Tap Launch on Mobile
                </p>
                <div className="grid grid-cols-4 gap-2">
                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center p-2 rounded-sm border border-charcoal-100 bg-[#faf8f2] hover:bg-[#f0ebe0] hover:border-spruce-700/30 transition-all text-center"
                  >
                    <span className="text-xs font-semibold text-spruce-900">PhonePe</span>
                    <span className="text-[9px] text-spruce-500">1-Tap</span>
                  </a>
                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center p-2 rounded-sm border border-charcoal-100 bg-[#faf8f2] hover:bg-[#f0ebe0] hover:border-spruce-700/30 transition-all text-center"
                  >
                    <span className="text-xs font-semibold text-spruce-900">Google Pay</span>
                    <span className="text-[9px] text-spruce-500">1-Tap</span>
                  </a>
                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center p-2 rounded-sm border border-charcoal-100 bg-[#faf8f2] hover:bg-[#f0ebe0] hover:border-spruce-700/30 transition-all text-center"
                  >
                    <span className="text-xs font-semibold text-spruce-900">Paytm</span>
                    <span className="text-[9px] text-spruce-500">1-Tap</span>
                  </a>
                  <a
                    href={order.upiUri}
                    className="flex flex-col items-center justify-center p-2 rounded-sm border border-charcoal-100 bg-[#faf8f2] hover:bg-[#f0ebe0] hover:border-spruce-700/30 transition-all text-center"
                  >
                    <span className="text-xs font-semibold text-spruce-900">CRED</span>
                    <span className="text-[9px] text-spruce-500">1-Tap</span>
                  </a>
                </div>
              </div>

              {/* Observation Status Radar */}
              <div className="flex items-center justify-between p-3 rounded-sm bg-emerald-500/5 border border-emerald-600/20 text-xs">
                <div className="flex items-center gap-2 text-emerald-800">
                  <span className="relative flex size-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full size-2 bg-emerald-600" />
                  </span>
                  <span className="font-medium">
                    {isChecking ? 'Checking bank credit...' : 'Listening for bank confirmation...'}
                  </span>
                </div>
                <span className="text-[10px] text-spruce-500 font-mono">
                  Order: {order.orderId.split('-').slice(0, 3).join('-')}
                </span>
              </div>

              {/* Delayed SMS Fallback Form */}
              <form onSubmit={handleManualUtrSubmit} className="pt-2 border-t border-charcoal-100">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11.5px] font-medium text-spruce-700 flex items-center gap-1">
                    <AlertCircle className="size-3 text-spruce-500" />
                    SMS taking time? Enter Bank Reference (UTR):
                  </label>
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="e.g. 412345678901 (12 digits)"
                    value={manualUtr}
                    onChange={(e) => setManualUtr(e.target.value)}
                    className="text-xs h-9 bg-white border-charcoal-100 font-mono"
                  />
                  <Button
                    type="submit"
                    disabled={isSubmittingUtr || !manualUtr.trim()}
                    className="h-9 px-3.5 bg-spruce-800 hover:bg-spruce-900 text-white text-xs whitespace-nowrap shrink-0"
                  >
                    {isSubmittingUtr ? 'Verifying...' : 'Confirm'}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
