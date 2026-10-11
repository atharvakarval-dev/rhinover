'use client';

import React, { useMemo } from 'react';
import {
  Archive,
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  GitBranch,
  Mail,
  Pencil,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
} from 'lucide-react';
import dynamic from "next/dynamic";
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { differenceInCalendarDays } from 'date-fns';

import { CustomPropertyEditor } from '@/components/common/custom-property-editor';
import { Icon } from '@/components/common/icon';
import { TabLinks } from '@/components/common/tab-links';
import DealUpdateForm from "@/components/forms/deal-update-form";
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { DEAL_DETAIL_TABS, DEAL_FORM_FIELDS } from '@/constants/deals';
import { ROUTES } from '@/constants/routes';
import { useDealDetail } from '@/hooks/containers/deals/useDealDetail';
import { useDealArchiveApi } from '@/hooks/http-api/deals/useDealArchiveApi';
import { formatAmount } from '@/utils/currency';
import { formatDateAndTime } from '@/utils/date';
import { NurtureEnrollmentModal } from '@/components/nurture/NurtureEnrollmentModal';
import { cn } from '@/lib/utils';

import DealCompanyUpdate from '../components/deal-company-update';
import DealContactRoleUpdate from '../components/deal-contact-role-update';
import DealContactUpdate from '../components/deal-contact-update';
import DealOwnerUpdate from '../components/deal-owner-update';
import { DealPriorities } from '../components/deal-priority/deal-priorities';
import { DealPipelineStepper } from '../components/deal-pipeline-stepper';

const EmailsTab = dynamic(() => import("../emails/email-tab"), {
  loading: () => <Spinner variant="center" />,
});

const NotesTab = dynamic(() => import("../notes/notes-tab"), {
  loading: () => <Spinner variant="center" />,
});

const ActivitiesTab = dynamic(() => import("../activities/activities-tab"), {
  loading: () => <Spinner variant="center" />,
});

const TasksTab = dynamic(() => import("../tasks/tasks-tab"), {
  loading: () => <Spinner variant="center" />,
});

const getInitials = (firstName?: string, lastName?: string) => {
  const f = firstName?.trim().charAt(0) || '';
  const l = lastName?.trim().charAt(0) || '';
  return (f + l).toUpperCase() || '?';
};

const getRelativeDateBadge = (dateString?: string | Date) => {
  if (!dateString) return null;
  const d = new Date(dateString);
  if (isNaN(d.getTime())) return null;
  const diff = differenceInCalendarDays(d, new Date());
  if (diff < 0) {
    return { text: `${Math.abs(diff)}d overdue`, isOverdue: true };
  }
  if (diff === 0) {
    return { text: 'Today', isToday: true };
  }
  return { text: `in ${diff}d`, isUpcoming: true };
};

const DealsDetail = () => {
  const { activeTabId, data, isLoading } = useDealDetail();
  const params: any = useParams();
  const router = useRouter();
  const { mutate: archiveDeal, isPending: isArchiving } = useDealArchiveApi();
  const [isNurtureModalOpen, setIsNurtureModalOpen] = React.useState(false);

  const closeRelative = useMemo(
    () => getRelativeDateBadge(data?.closeDate),
    [data?.closeDate]
  );
  const nextStepRelative = useMemo(
    () => getRelativeDateBadge(data?.nextStepDate),
    [data?.nextStepDate]
  );

  const ownerInitials = useMemo(
    () => getInitials(data?.owner?.firstName, data?.owner?.lastName),
    [data?.owner]
  );

  if (isLoading) {
    return <Spinner variant="center" />;
  }

  return (
    <div className="w-full flex flex-col space-y-6 pb-12">
      {/* Top Breadcrumb & Record Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-spruce-600">
          <Link
            href={ROUTES.DEALS.url}
            className="inline-flex items-center gap-1 font-medium text-spruce-700 hover:text-spruce-950 transition-colors"
          >
            <ArrowLeft className="size-3.5" />
            Deals
          </Link>
          <span className="text-charcoal-300">/</span>
          <span className="truncate max-w-[200px] sm:max-w-xs font-semibold text-spruce-950">
            {data?.name || "Deal Details"}
          </span>
          <span className="text-charcoal-300">/</span>
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-spruce-mist/10 text-spruce-800">
            <span className="size-1.5 rounded-full bg-verdant-300 animate-pulse" />
            Opportunity Record
          </span>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            variant="outline"
            size="sm"
            className="rounded-full text-xs font-[475] border-charcoal-200 hover:border-spruce-700 hover:bg-cream-warm"
            onClick={() => setIsNurtureModalOpen(true)}
          >
            <Sparkles className="size-3.5 mr-1.5 text-spruce-700" />
            Enroll in Nurture
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="rounded-full text-xs font-[475] text-zest-800 border-charcoal-200 hover:border-zest-700 hover:bg-zest-blush/40"
            disabled={isArchiving}
            onClick={() =>
              archiveDeal(Number(params.id), {
                onSuccess: () => router.push(ROUTES.DEALS.url),
              })
            }
          >
            <Icon icon={Archive} size="sm" className="mr-1.5" />
            Archive Deal
          </Button>
        </div>
      </div>

      {/* Main Deal Identity Banner & Metric Cards */}
      <div className="rounded-[8px] border border-charcoal-100 bg-pure-white p-5 sm:p-6 shadow-xs space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-2 flex-1">
            <div className="flex items-center gap-2 text-xs font-medium text-spruce-600">
              <DealUpdateForm title="Update Pipeline" update={DEAL_FORM_FIELDS.pipeline}>
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-charcoal-mist border border-charcoal-200 hover:border-spruce-300 hover:bg-pure-white transition-all text-spruce-800 cursor-pointer"
                >
                  <GitBranch className="size-3 text-spruce-600" />
                  <span>Pipeline:</span>
                  <span className="font-semibold text-spruce-950">
                    {data?.pipeline?.name || "Default"}
                  </span>
                </button>
              </DealUpdateForm>

              {data?.type && (
                <DealUpdateForm title="Update Deal Type" update={DEAL_FORM_FIELDS.dealType}>
                  <button
                    type="button"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-charcoal-mist border border-charcoal-200 hover:border-spruce-300 hover:bg-pure-white transition-all text-spruce-700 capitalize cursor-pointer text-xs"
                  >
                    <Briefcase className="size-3 text-spruce-600" />
                    <span>{data.type} business</span>
                  </button>
                </DealUpdateForm>
              )}
            </div>

            <DealUpdateForm title="Update Name" update={DEAL_FORM_FIELDS.name}>
              <div className="group flex items-center gap-2 cursor-pointer pt-1">
                <h1 className="text-2xl sm:text-3xl font-display font-medium tracking-tight text-spruce-950 group-hover:text-spruce-700 transition-colors">
                  {data?.name || "Untitled Opportunity"}
                </h1>
                <Pencil className="size-4 text-spruce-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            </DealUpdateForm>
          </div>

          {/* Quick Priority & Owner Assignment */}
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex flex-col gap-1 items-start sm:items-end">
              <span className="text-[10px] uppercase tracking-wider font-medium text-spruce-500">
                Priority Level
              </span>
              <DealPriorities />
            </div>

            <div className="h-8 w-px bg-charcoal-200 hidden sm:block" />

            <DealOwnerUpdate>
              <button
                type="button"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-[6px] border border-charcoal-200 bg-cream-warm/50 hover:bg-cream-warm hover:border-spruce-300 transition-all text-left cursor-pointer group"
              >
                <div className="size-7 rounded-full bg-spruce-900 text-pure-white text-[11px] font-semibold flex items-center justify-center shadow-xs">
                  {ownerInitials}
                </div>
                <div>
                  <span className="text-[10px] text-spruce-500 block leading-tight">
                    Deal Owner
                  </span>
                  <span className="text-xs font-semibold text-spruce-950 group-hover:text-spruce-700 transition-colors block">
                    {data?.owner
                      ? `${data.owner.firstName} ${data.owner.lastName || ""}`
                      : "Unassigned"}
                  </span>
                </div>
              </button>
            </DealOwnerUpdate>
          </div>
        </div>

        {/* 3 Key Vitals Stat Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* 1: Deal Value */}
          <DealUpdateForm title="Update Amount" update={DEAL_FORM_FIELDS.amount}>
            <div className="group rounded-[6px] border border-charcoal-100 bg-cream-warm/40 p-3.5 hover:bg-cream-warm hover:border-spruce-300 transition-all cursor-pointer">
              <div className="flex items-center justify-between text-spruce-600 mb-1">
                <span className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">
                  Deal Value
                </span>
                <Pencil className="size-3 text-spruce-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-xl sm:text-2xl font-semibold tracking-tight text-spruce-950">
                  {data?.amount
                    ? formatAmount(data?.amount, data?.currency)
                    : "--"}
                </span>
                {data?.currency && (
                  <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-charcoal-mist border border-charcoal-200 text-spruce-700 uppercase">
                    {data.currency}
                  </span>
                )}
              </div>
            </div>
          </DealUpdateForm>

          {/* 2: Target Close Date */}
          <DealUpdateForm title="Update Close Date" update={DEAL_FORM_FIELDS.closeDate}>
            <div className="group rounded-[6px] border border-charcoal-100 bg-cream-warm/40 p-3.5 hover:bg-cream-warm hover:border-spruce-300 transition-all cursor-pointer">
              <div className="flex items-center justify-between text-spruce-600 mb-1">
                <span className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">
                  Target Close
                </span>
                <Pencil className="size-3 text-spruce-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm sm:text-base font-semibold text-spruce-950 font-mono">
                  {data?.closeDate ? formatDateAndTime(data.closeDate) : "--"}
                </span>
                {closeRelative && (
                  <span
                    className={cn(
                      "text-[10px] font-medium px-2 py-0.5 rounded-full",
                      closeRelative.isOverdue &&
                        "bg-zest-blush text-zest-700 border border-zest-700/30",
                      closeRelative.isToday &&
                        "bg-amber-100 text-amber-800 border border-amber-300",
                      closeRelative.isUpcoming &&
                        "bg-spruce-mist/10 text-spruce-800"
                    )}
                  >
                    {closeRelative.text}
                  </span>
                )}
              </div>
            </div>
          </DealUpdateForm>

          {/* 3: Next Scheduled Action */}
          <DealUpdateForm title="Update Next Step" update={DEAL_FORM_FIELDS.nextStep}>
            <div className="group rounded-[6px] border border-charcoal-100 bg-cream-warm/40 p-3.5 hover:bg-cream-warm hover:border-spruce-300 transition-all cursor-pointer">
              <div className="flex items-center justify-between text-spruce-600 mb-1">
                <span className="text-[11px] uppercase tracking-wider font-medium text-spruce-600">
                  Next Action
                </span>
                <Pencil className="size-3 text-spruce-400 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-spruce-950 truncate">
                  {data?.nextStep || "No scheduled action"}
                </span>
                {nextStepRelative && (
                  <span
                    className={cn(
                      "text-[10px] font-medium px-2 py-0.5 rounded-full whitespace-nowrap shrink-0",
                      nextStepRelative.isOverdue &&
                        "bg-zest-blush text-zest-700 border border-zest-700/30",
                      nextStepRelative.isToday &&
                        "bg-amber-100 text-amber-800 border border-amber-300",
                      nextStepRelative.isUpcoming &&
                        "bg-spruce-mist/10 text-spruce-800"
                    )}
                  >
                    {nextStepRelative.text}
                  </span>
                )}
              </div>
            </div>
          </DealUpdateForm>
        </div>

        {/* Visual Pipeline Stage Stepper */}
        <div className="pt-1">
          <DealPipelineStepper />
        </div>
      </div>

      {/* Main Two-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Deal Intelligence & Metadata Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          {/* Card 1: Deal Attributes */}
          <Card className="rounded-[8px] p-5 border-charcoal-100 bg-pure-white shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
              <div className="flex items-center gap-2">
                <Briefcase className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Deal Attributes
                </h2>
              </div>
              <span className="text-[11px] font-mono text-spruce-500">
                ID #{params.id}
              </span>
            </div>

            <div className="divide-y divide-charcoal-100/70 text-xs">
              <div className="py-2.5 flex items-center justify-between">
                <span className="text-spruce-600">Deal Owner</span>
                <DealOwnerUpdate>
                  <button
                    type="button"
                    className="font-medium text-spruce-950 hover:text-spruce-700 flex items-center gap-1.5 cursor-pointer"
                  >
                    <div className="size-4.5 rounded-full bg-spruce-800 text-pure-white text-[9px] flex items-center justify-center font-bold">
                      {ownerInitials}
                    </div>
                    <span>
                      {data?.owner
                        ? `${data.owner.firstName} ${data.owner.lastName || ""}`
                        : "Unassigned"}
                    </span>
                    <Pencil className="size-2.5 text-spruce-400" />
                  </button>
                </DealOwnerUpdate>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-spruce-600">Deal Type</span>
                <DealUpdateForm title="Update Deal Type" update={DEAL_FORM_FIELDS.dealType}>
                  <button
                    type="button"
                    className="font-medium text-spruce-950 hover:text-spruce-700 capitalize flex items-center gap-1 cursor-pointer"
                  >
                    <span>{data?.type || "New"} Business</span>
                    <Pencil className="size-2.5 text-spruce-400" />
                  </button>
                </DealUpdateForm>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-spruce-600">Created On</span>
                <span className="font-mono text-spruce-900">
                  {data?.createdAt ? formatDateAndTime(data.createdAt) : "--"}
                </span>
              </div>

              <div className="py-2.5 flex items-center justify-between">
                <span className="text-spruce-600">Last Modified</span>
                <span className="font-mono text-spruce-900">
                  {data?.updatedAt ? formatDateAndTime(data.updatedAt) : "--"}
                </span>
              </div>
            </div>
          </Card>

          {/* Card 2: Next Action Commitment Card */}
          <Card className="rounded-[8px] p-5 border-charcoal-100 bg-pure-white shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
              <div className="flex items-center gap-2">
                <Target className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Next Step
                </h2>
              </div>
              <DealUpdateForm title="Update Next Step" update={DEAL_FORM_FIELDS.nextStep}>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-spruce-600 hover:text-spruce-950"
                >
                  <Pencil className="size-3 mr-1" />
                  Edit
                </Button>
              </DealUpdateForm>
            </div>

            {data?.nextStep ? (
              <div className="mt-3 rounded-[6px] border border-charcoal-100 bg-cream-warm/60 p-3.5 space-y-2">
                <p className="text-xs font-semibold text-spruce-950 leading-relaxed">
                  {data.nextStep}
                </p>
                <div className="flex items-center justify-between text-[11px] pt-1 border-t border-charcoal-200/50">
                  <span className="text-spruce-600 flex items-center gap-1">
                    <Calendar className="size-3 text-spruce-500" />
                    {data?.nextStepDate
                      ? formatDateAndTime(data.nextStepDate)
                      : "No due date"}
                  </span>
                  {nextStepRelative && (
                    <span
                      className={cn(
                        "font-medium px-2 py-0.5 rounded-full text-[10px]",
                        nextStepRelative.isOverdue &&
                          "bg-zest-blush text-zest-700",
                        nextStepRelative.isToday &&
                          "bg-amber-100 text-amber-800",
                        nextStepRelative.isUpcoming &&
                          "bg-spruce-mist/10 text-spruce-800"
                      )}
                    >
                      {nextStepRelative.text}
                    </span>
                  )}
                </div>
              </div>
            ) : (
              <div className="mt-3 text-center py-4 rounded-[6px] border border-dashed border-charcoal-200 bg-charcoal-mist/40">
                <p className="text-xs text-spruce-mist mb-2">
                  No scheduled next step
                </p>
                <DealUpdateForm title="Update Next Step" update={DEAL_FORM_FIELDS.nextStep}>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs rounded-full border-charcoal-200"
                  >
                    + Add Next Step
                  </Button>
                </DealUpdateForm>
              </div>
            )}
          </Card>

          {/* Card 3: Contacts & Buying Roles */}
          <Card className="rounded-[8px] p-5 border-charcoal-100 bg-pure-white shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
              <div className="flex items-center gap-2">
                <Users className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Contacts & Buying Roles
                </h2>
                <span className="text-[11px] font-mono px-1.5 py-0.2 rounded-full bg-charcoal-mist border border-charcoal-200 text-spruce-600">
                  {data?.contacts?.length || 0}
                </span>
              </div>
              <DealContactUpdate>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-spruce-600 hover:text-spruce-950"
                >
                  <Pencil className="size-3 mr-1" />
                  Manage
                </Button>
              </DealContactUpdate>
            </div>

            <div className="mt-3 space-y-2.5">
              {data?.contacts && data.contacts.length > 0 ? (
                data.contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="flex items-center justify-between gap-2 p-2.5 rounded-[6px] border border-charcoal-100 bg-pure-white hover:bg-cream-warm/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="size-8 rounded-full bg-spruce-100 text-spruce-800 text-xs font-semibold flex items-center justify-center shrink-0 border border-spruce-200">
                        {getInitials(contact.firstName, contact.lastName)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-semibold text-spruce-950 truncate">
                            {contact.firstName} {contact.lastName || ""}
                          </span>
                          {contact.isPrimary && (
                            <span className="text-[9px] uppercase tracking-wider font-semibold px-1.5 py-0.2 rounded bg-spruce-900 text-pure-white">
                              Primary
                            </span>
                          )}
                        </div>
                        <a
                          href={`mailto:${contact.email}`}
                          className="text-[11px] text-spruce-600 hover:text-spruce-900 hover:underline flex items-center gap-1 truncate"
                        >
                          <Mail className="size-2.5 text-spruce-400" />
                          <span className="truncate">{contact.email}</span>
                        </a>
                      </div>
                    </div>

                    <DealContactRoleUpdate
                      dealId={params.id}
                      contactId={contact.id}
                      currentRole={contact.buyingRole}
                    >
                      <button
                        type="button"
                        className={cn(
                          "text-[11px] px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition-all cursor-pointer border",
                          contact.buyingRole
                            ? "bg-verdant-whisper text-spruce-900 border-verdant-300 hover:bg-verdant-200"
                            : "bg-charcoal-mist text-spruce-600 border-charcoal-200 hover:border-spruce-300"
                        )}
                      >
                        {contact.buyingRole || "+ Set role"}
                      </button>
                    </DealContactRoleUpdate>
                  </div>
                ))
              ) : (
                <div className="text-center py-4 rounded-[6px] border border-dashed border-charcoal-200 bg-charcoal-mist/40">
                  <p className="text-xs text-spruce-mist mb-2">
                    No contacts associated
                  </p>
                  <DealContactUpdate>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs rounded-full border-charcoal-200"
                    >
                      + Assign Contact
                    </Button>
                  </DealContactUpdate>
                </div>
              )}
            </div>
          </Card>

          {/* Card 4: Associated Companies */}
          <Card className="rounded-[8px] p-5 border-charcoal-100 bg-pure-white shadow-xs">
            <div className="flex items-center justify-between pb-3 border-b border-charcoal-100">
              <div className="flex items-center gap-2">
                <Building2 className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Associated Companies
                </h2>
                <span className="text-[11px] font-mono px-1.5 py-0.2 rounded-full bg-charcoal-mist border border-charcoal-200 text-spruce-600">
                  {data?.companies?.length || 0}
                </span>
              </div>
              <DealCompanyUpdate>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-spruce-600 hover:text-spruce-950"
                >
                  <Pencil className="size-3 mr-1" />
                  Manage
                </Button>
              </DealCompanyUpdate>
            </div>

            <div className="mt-3 space-y-2">
              {data?.companies && data.companies.length > 0 ? (
                data.companies.map((company) => (
                  <div
                    key={company.id}
                    className="flex items-center justify-between p-2.5 rounded-[6px] border border-charcoal-100 bg-pure-white hover:bg-cream-warm/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="size-8 rounded-[6px] bg-charcoal-mist border border-charcoal-200 flex items-center justify-center text-spruce-700">
                        <Building2 className="size-4" />
                      </div>
                      <span className="text-xs font-semibold text-spruce-950">
                        {company.name}
                      </span>
                    </div>

                    {company.isPrimary && (
                      <span className="text-[9px] uppercase tracking-wider font-semibold px-2 py-0.5 rounded bg-spruce-mist/20 text-spruce-900">
                        Primary
                      </span>
                    )}
                  </div>
                ))
              ) : (
                <div className="text-center py-4 rounded-[6px] border border-dashed border-charcoal-200 bg-charcoal-mist/40">
                  <p className="text-xs text-spruce-mist mb-2">
                    No companies associated
                  </p>
                  <DealCompanyUpdate>
                    <Button
                      variant="outline"
                      size="sm"
                      className="h-7 text-xs rounded-full border-charcoal-200"
                    >
                      + Assign Company
                    </Button>
                  </DealCompanyUpdate>
                </div>
              )}
            </div>
          </Card>

          {/* Card 5: Qualification & Deal Intelligence (If available) */}
          {(data?.primaryUseCase ||
            data?.painDesiredOutcome ||
            data?.urgency ||
            data?.technicalRequirements ||
            data?.engagementType) && (
            <Card className="rounded-[8px] p-5 border-charcoal-100 bg-pure-white shadow-xs">
              <div className="flex items-center gap-2 pb-3 border-b border-charcoal-100">
                <ShieldCheck className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Deal Qualification
                </h2>
              </div>

              <div className="mt-3 space-y-3 text-xs">
                {data?.urgency && (
                  <div className="flex items-center justify-between">
                    <span className="text-spruce-600">Urgency</span>
                    <span className="font-semibold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {data.urgency}
                    </span>
                  </div>
                )}
                {data?.primaryUseCase && (
                  <div>
                    <span className="text-spruce-600 block mb-0.5">Primary Use Case</span>
                    <p className="font-medium text-spruce-950 bg-cream-warm/60 p-2 rounded-[4px] border border-charcoal-100">
                      {data.primaryUseCase}
                    </p>
                  </div>
                )}
                {data?.painDesiredOutcome && (
                  <div>
                    <span className="text-spruce-600 block mb-0.5">Pain & Desired Outcome</span>
                    <p className="font-medium text-spruce-950 bg-cream-warm/60 p-2 rounded-[4px] border border-charcoal-100">
                      {data.painDesiredOutcome}
                    </p>
                  </div>
                )}
                {data?.technicalRequirements && (
                  <div>
                    <span className="text-spruce-600 block mb-0.5">Technical Requirements</span>
                    <p className="font-medium text-spruce-950 bg-cream-warm/60 p-2 rounded-[4px] border border-charcoal-100">
                      {data.technicalRequirements}
                    </p>
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Custom Property Editor */}
          <CustomPropertyEditor objectType="deal" recordId={Number(params.id)} />
        </div>

        {/* Right Column: Execution Workspace & Engagement Hub */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className="bg-pure-white rounded-[8px] border border-charcoal-100 p-4 sm:p-5 shadow-xs">
            <TabLinks
              className="mb-5 border-b border-charcoal-100 pb-0"
              tabs={[
                { id: DEAL_DETAIL_TABS.NOTES, label: 'Notes' },
                { id: DEAL_DETAIL_TABS.TASKS, label: 'Tasks' },
                { id: DEAL_DETAIL_TABS.ACTIVITIES, label: 'Activities' },
                { id: DEAL_DETAIL_TABS.EMAILS, label: 'Emails' },
              ]}
            />

            <div className="min-h-[320px]">
              {activeTabId === DEAL_DETAIL_TABS.ACTIVITIES && <ActivitiesTab />}
              {activeTabId === DEAL_DETAIL_TABS.NOTES && <NotesTab />}
              {activeTabId === DEAL_DETAIL_TABS.EMAILS && <EmailsTab />}
              {activeTabId === DEAL_DETAIL_TABS.TASKS && <TasksTab />}
            </div>
          </div>
        </div>
      </div>

      <NurtureEnrollmentModal
        isOpen={isNurtureModalOpen}
        onClose={() => setIsNurtureModalOpen(false)}
        dealId={Number(params.id)}
        defaultName={data?.name}
      />
    </div>
  );
};

export default DealsDetail;
