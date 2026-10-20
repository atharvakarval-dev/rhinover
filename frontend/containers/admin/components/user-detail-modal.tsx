"use client";

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import {
  AdminUserItem,
  toggleUserActiveService,
  verifyUserEmailService,
} from "@/services/admin/admin-service";
import { toast } from "sonner";
import {
  User as UserIcon,
  Mail,
  Phone,
  Building2,
  Calendar,
  CheckCircle2,
  XCircle,
  Shield,
  CreditCard,
  Power,
} from "lucide-react";

interface UserDetailModalProps {
  user: AdminUserItem | null;
  isOpen: boolean;
  onClose: () => void;
  onRefresh: () => void;
  onOpenEditSubscription?: (orgId: number, orgName: string, sub: any) => void;
}

export const UserDetailModal: React.FC<UserDetailModalProps> = ({
  user,
  isOpen,
  onClose,
  onRefresh,
  onOpenEditSubscription,
}) => {
  const [isTogglingActive, setIsTogglingActive] = useState(false);
  const [isVerifyingEmail, setIsVerifyingEmail] = useState(false);

  if (!user) return null;

  const handleToggleActive = async () => {
    try {
      setIsTogglingActive(true);
      const res = await toggleUserActiveService(user.id);
      toast.success(res.message);
      onRefresh();
    } catch {
      toast.error("Failed to toggle user status.");
    } finally {
      setIsTogglingActive(false);
    }
  };

  const handleVerifyEmail = async () => {
    try {
      setIsVerifyingEmail(true);
      const res = await verifyUserEmailService(user.id);
      toast.success(res.message);
      onRefresh();
    } catch {
      toast.error("Failed to verify user email.");
    } finally {
      setIsVerifyingEmail(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[600px] bg-pure-white border border-charcoal-200 shadow-2xl rounded-2xl p-6">
        <DialogHeader className="space-y-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="size-10 rounded-full bg-spruce-900 text-pure-white flex items-center justify-center font-bold text-sm">
                {user.firstName?.[0] || user.email?.[0] || "U"}
              </div>
              <div>
                <DialogTitle className="text-base font-bold text-spruce-950 flex items-center gap-2">
                  {user.fullName}
                  {user.isVerified ? (
                    <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="size-3" />
                      Verified
                    </span>
                  ) : (
                    <span className="text-[10px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200 flex items-center gap-1">
                      <XCircle className="size-3" />
                      Unverified
                    </span>
                  )}
                </DialogTitle>
                <DialogDescription className="text-xs text-spruce-600">
                  User ID: #{user.id} • Registered {new Date(user.createdAt).toLocaleString()}
                </DialogDescription>
              </div>
            </div>

            <span
              className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${
                user.isActive
                  ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                  : "bg-charcoal-100 text-charcoal-600 border-charcoal-200"
              }`}
            >
              {user.isActive ? "Active Account" : "Deactivated"}
            </span>
          </div>
        </DialogHeader>

        <div className="space-y-4 my-2">
          {/* Identity & Contact Details */}
          <div className="grid grid-cols-2 gap-3 p-3.5 bg-charcoal-50/70 rounded-xl border border-charcoal-200/70 text-xs">
            <div className="flex items-center gap-2 text-spruce-800">
              <Mail className="size-3.5 text-spruce-500 shrink-0" />
              <span className="truncate select-all">{user.email}</span>
            </div>
            <div className="flex items-center gap-2 text-spruce-800">
              <Phone className="size-3.5 text-spruce-500 shrink-0" />
              <span>
                {user.mobileNumber
                  ? `${user.countryCode} ${user.mobileNumber}`
                  : "No phone specified"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-spruce-800">
              <Building2 className="size-3.5 text-spruce-500 shrink-0" />
              <span>Workspace: {user.primaryOrganization}</span>
            </div>
            <div className="flex items-center gap-2 text-spruce-800">
              <CreditCard className="size-3.5 text-spruce-500 shrink-0" />
              <span>Tier: <strong className="font-semibold text-spruce-950">{user.primaryPlan}</strong> ({user.primaryStatus})</span>
            </div>
          </div>

          {/* Workspaces & Subscriptions List */}
          <div>
            <div className="text-xs font-semibold text-spruce-800 uppercase tracking-wide mb-2 flex items-center justify-between">
              <span>Associated Workspaces & Subscriptions ({user.organizations?.length || 0})</span>
            </div>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {user.organizations?.length === 0 ? (
                <div className="p-3 text-center text-xs text-spruce-500 bg-charcoal-50 rounded-lg">
                  This user has not joined or created an organization yet.
                </div>
              ) : (
                user.organizations?.map((org) => {
                  const sub = org.subscription;
                  return (
                    <div
                      key={org.id}
                      className="p-3 rounded-lg border border-charcoal-200/90 bg-pure-white flex items-center justify-between text-xs hover:border-spruce-400 transition-all"
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-spruce-950">{org.name}</span>
                          <span className="text-[10px] font-medium text-spruce-600 bg-spruce-50 px-1.5 py-0.2 rounded border border-spruce-200">
                            Role: {org.role}
                          </span>
                          {org.isDefault && (
                            <span className="text-[9.5px] uppercase font-bold text-verdant-800 bg-emerald-100/70 px-1.5 py-0.2 rounded">
                              Default
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-spruce-600">
                          Plan: <span className="font-semibold text-emerald-800">{sub?.plan || "FREE"}</span> • Status: {sub?.status || "ACTIVE"} • Cycle: {sub?.billingCycle || "MONTHLY"}
                          {sub?.endDate && (
                            <span> • Valid till {new Date(sub.endDate).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>

                      {onOpenEditSubscription && (
                        <Button
                          variant="outline"
                          size="sm"
                          className="h-7 text-[11px] px-2.5"
                          onClick={() => {
                            onClose();
                            onOpenEditSubscription(org.id, org.name, sub);
                          }}
                        >
                          Edit Plan
                        </Button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        <DialogFooter className="pt-3 border-t border-charcoal-100 flex items-center justify-between sm:justify-between w-full">
          <div className="flex items-center gap-2">
            {!user.isVerified && (
              <Button
                variant="verdant"
                size="sm"
                onClick={handleVerifyEmail}
                loading={isVerifyingEmail}
                loadingText="Verifying..."
                className="text-xs"
              >
                Force Verify Email
              </Button>
            )}

            <Button
              variant={user.isActive ? "destructive" : "verdant"}
              size="sm"
              onClick={handleToggleActive}
              loading={isTogglingActive}
              loadingText="Updating..."
              className="text-xs"
            >
              <Power className="size-3 mr-1" />
              {user.isActive ? "Deactivate User" : "Activate User"}
            </Button>
          </div>

          <Button variant="outline" size="sm" onClick={onClose} className="text-xs">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
