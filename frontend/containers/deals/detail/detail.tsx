'use client';

import React, { useMemo, useState } from 'react';
import {
  Archive,
  ArrowLeft,
  Briefcase,
  Building2,
  Calendar,
  Check,
  ChevronDown,
  Clock,
  Copy,
  FileText,
  CheckSquare,
  Activity,
  GitBranch,
  Mail,
  Pencil,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  AlertTriangle,
  Package,
  PhoneCall,
  Bell,
  BellOff,
} from 'lucide-react';
import dynamic from "next/dynamic";
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { differenceInCalendarDays } from 'date-fns';
import { toast } from 'sonner';
import { useQueryClient } from '@tanstack/react-query';
import { ConfirmDialog } from '@/components/common/confirm-dialog';

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useActivityFollowApi } from '@/hooks/http-api/activities/useActivityFollowApi';

import { CustomPropertyEditor } from '@/components/common/custom-property-editor';
import { Icon } from '@/components/common/icon';
import { TabLinks } from '@/components/common/tab-links';
import DealUpdateForm from "@/components/forms/deal-update-form";
import { NoteForm } from '@/components/forms/note-form';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { DEAL_DETAIL_TABS, DEAL_FORM_FIELDS } from '@/constants/deals';
import { ROUTES } from '@/constants/routes';
import { useDealDetail } from '@/hooks/containers/deals/useDealDetail';
import { useDealArchiveApi, useRestoreDealApi } from '@/hooks/http-api/deals/useDealArchiveApi';
import { useDealUpdateApi } from '@/hooks/http-api/deals/useDealUpdateApi';
import { usePipelineDetailApi } from '@/hooks/http-api/pipelines/usePipelineDetailApi';
import { formatAmount } from '@/utils/currency';
import { formatDateAndTime } from '@/utils/date';
import { NurtureEnrollmentModal } from '@/components/nurture/NurtureEnrollmentModal';
import { ClosedLostModal } from '@/components/modals/closed-lost-modal';
import { LogCallModal } from '@/components/modals/log-call-modal';
import { ErpnextExportModal } from '@/components/modals/erpnext-export-modal';
import { WhatsAppChatTab } from '@/components/whatsapp/whatsapp-chat-tab';
import { AgentPanel } from '@/components/agent/agent-panel';
import { MeetingsTab } from '@/components/calendar/meetings-tab';
import { Receipt } from 'lucide-react';
import { cn } from '@/lib/utils';

import DealCompanyUpdate from '../components/deal-company-update';
import DealContactRoleUpdate from '../components/deal-contact-role-update';
import DealContactUpdate from '../components/deal-contact-update';
import DealOwnerUpdate from '../components/deal-owner-update';
import { DealPriorities } from '../components/deal-priority/deal-priorities';
import { DealPipelineStepper } from '../components/deal-pipeline-stepper';
import { TaskCreate } from '../tasks/task-create';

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

const ProductsTab = dynamic(() => import("../products/deal-products-tab"), {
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
  const queryClient = useQueryClient();
  const restore = useRestoreDealApi();
  const { mutate: archiveDeal, isPending: isArchiving } = useDealArchiveApi();
  const { mutate: updateDeal, isPending: isUpdatingDeal } = useDealUpdateApi();
  const dealId = Number(params?.id);
  const validDealId = !isNaN(dealId) && dealId > 0 ? dealId : 0;
  const follow = useActivityFollowApi({
    trackableType: 'Deal',
    trackableId: validDealId,
  });
  const [isNurtureModalOpen, setIsNurtureModalOpen] = useState(false);
  const [isLostModalOpen, setIsLostModalOpen] = useState(false);
  const [isLogCallModalOpen, setIsLogCallModalOpen] = useState(false);
  const [isErpnextModalOpen, setIsErpnextModalOpen] = useState(false);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [confirmArchiveOpen, setConfirmArchiveOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [copiedEmailId, setCopiedEmailId] = useState<number | null>(null);

  // Accordion open/collapse state for left rail cards
  const [openSections, setOpenSections] = useState({
    attributes: true,
    nextStep: true,
    contacts: true,
    companies: true,
    qualification: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const handleConfirmLost = ({
    closedLostReason,
    closedLostNotes,
  }: {
    closedLostReason: string;
    closedLostNotes?: string;
  }) => {
    updateDeal(
      {
        id: Number(params.id),
        closedLostReason,
        closedLostNotes,
      },
      {
        onSuccess: () => {
          toast.success("Deal marked as Closed Lost");
          setIsLostModalOpen(false);
          queryClient.invalidateQueries({ queryKey: ["deal-detail", Number(params.id)] });
        },
      }
    );
  };

  // Pipeline stages & probability calculation
  const { data: pipelineData } = usePipelineDetailApi({
    id: data?.pipeline?.id,
  });

  const currentStageProbability = useMemo(() => {
    if (!data?.stage?.id || !pipelineData?.stages) return null;
    const stage = pipelineData.stages.find((s) => s.id === data.stage.id);
    return stage?.probability ?? null;
  }, [data?.stage?.id, pipelineData?.stages]);

  const effectiveProbability = (data as any)?.probability ?? currentStageProbability ?? 100;

  const weightedAmount = useMemo(() => {
    if (
      typeof data?.amount !== 'number' ||
      typeof currentStageProbability !== 'number'
    ) {
      return null;
    }
    return (data.amount * currentStageProbability) / 100;
  }, [data?.amount, currentStageProbability]);

  const effectiveExpectedValue =
    (data as any)?.expectedDealValue ??
    weightedAmount ??
    (typeof data?.amount === 'number'
      ? Math.round(((data.amount * effectiveProbability) / 100) * 100) / 100
      : null);

  // Deal age calculation
  const dealAgeDays = useMemo(() => {
    if (!data?.createdAt) return null;
    const created = new Date(data.createdAt);
    if (isNaN(created.getTime())) return null;
    return Math.max(0, differenceInCalendarDays(new Date(), created));
  }, [data?.createdAt]);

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

  const handleCopy = (text: string, label: string) => {
    if (navigator?.clipboard) {
      navigator.clipboard.writeText(text);
      toast.success(`${label} copied to clipboard`);
    }
  };

  const handleCopyDealId = () => {
    handleCopy(String(params.id), 'Deal ID');
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 2000);
  };

  const handleCopyEmail = (email: string, contactId: number) => {
    handleCopy(email, 'Email');
    setCopiedEmailId(contactId);
    setTimeout(() => setCopiedEmailId(null), 2000);
  };

  if (data?.deletedAt) {
    return <div className="space-y-4 p-8">
      <Link href={ROUTES.DEALS.url}>Back to deals</Link>
      <h1 className="text-xl font-semibold">{data.name} is archived</h1>
      <Button disabled={restore.isPending} onClick={() => restore.mutate(Number(params.id))}>Restore deal</Button>
    </div>;
  }

  if (isLoading) {
    return <Spinner variant="center" />;
  }

  return (
    <div className="w-full flex flex-col space-y-6 pb-12">
      {/* Top Breadcrumb & Record Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-spruce-600 flex-wrap">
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
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-spruce-mist/10 text-spruce-800 border border-charcoal-200/50">
            <span className="size-1.5 rounded-full bg-verdant-300 animate-pulse" />
            Opportunity Record
          </span>

          <button
            type="button"
            onClick={handleCopyDealId}
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono text-spruce-500 hover:text-spruce-900 hover:bg-charcoal-mist border border-transparent hover:border-charcoal-200 transition-all cursor-pointer"
            title="Click to copy Deal ID"
          >
            <span>#{params.id}</span>
            {copiedId ? (
              <Check className="size-3 text-emerald-600" />
            ) : (
              <Copy className="size-2.5 text-spruce-400" />
            )}
          </button>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto flex-wrap">
          {!(data as any)?.closedLostReason && (
            <Button
              variant="outline"
              size="sm"
              className="rounded-[6px] h-8 text-xs font-[475] text-rose-700 border-charcoal-200 hover:border-rose-300 hover:bg-rose-50"
              onClick={() => setIsLostModalOpen(true)}
            >
              <AlertTriangle className="size-3.5 mr-1.5 text-rose-600" />
              Mark as Lost
            </Button>
          )}

          <Button
            variant="outline"
            size="sm"
            className="rounded-[6px] h-8 text-xs font-[475] border-charcoal-200 hover:border-spruce-700 hover:bg-cream-warm"
            onClick={() => setIsNurtureModalOpen(true)}
          >
            <Sparkles className="size-3.5 mr-1.5 text-spruce-700" />
            Enroll in Nurture
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="rounded-[6px] h-8 text-xs font-[475] border-charcoal-200 hover:border-emerald-700 hover:bg-emerald-50 text-emerald-900"
            onClick={() => setIsErpnextModalOpen(true)}
          >
            <Receipt className="size-3.5 mr-1.5 text-emerald-700" />
            Export to ERPNext
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="rounded-[6px] h-8 text-xs font-[475] text-zest-800 border-charcoal-200 hover:border-zest-700 hover:bg-zest-blush/40"
            disabled={isArchiving}
            onClick={() => setConfirmArchiveOpen(true)}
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
            <div className="flex items-center gap-2 text-xs font-medium text-spruce-600 flex-wrap">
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

              {typeof dealAgeDays === 'number' && (
                <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-[4px] bg-charcoal-mist/70 border border-charcoal-200/70 text-spruce-600 text-xs">
                  <Clock className="size-3 text-spruce-400" />
                  <span>Age: {dealAgeDays}d</span>
                </span>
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

            {((data as any)?.erpnextQuotationId || (data as any)?.erpnextInvoiceId) && (
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                {(data as any)?.erpnextQuotationId && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-mono font-medium">
                    <Receipt className="size-3 text-emerald-700" />
                    ERPNext Quotation: {(data as any).erpnextQuotationId}
                  </span>
                )}
                {(data as any)?.erpnextInvoiceId && (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-blue-50 text-blue-800 border border-blue-200 text-xs font-mono font-medium">
                    <Receipt className="size-3 text-blue-700" />
                    ERPNext Invoice: {(data as any).erpnextInvoiceId}
                  </span>
                )}
              </div>
            )}

            {(data as any)?.closedLostReason && (
              <div className="flex items-start gap-2.5 p-3 rounded-[6px] bg-rose-50 border border-rose-200 text-rose-900 text-xs mt-3">
                <AlertTriangle className="size-4 text-rose-600 mt-0.5 shrink-0" />
                <div className="space-y-0.5">
                  <div className="font-semibold flex items-center gap-2">
                    <span>Opportunity Marked Closed Lost</span>
                    <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-rose-200 text-rose-950 font-bold">
                      Reason: {(data as any).closedLostReason}
                    </span>
                  </div>
                  {(data as any).closedLostNotes && (
                    <p className="text-rose-800 text-[11px] leading-relaxed">
                      {(data as any).closedLostNotes}
                    </p>
                  )}
                </div>
              </div>
            )}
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

        {/* 3 Key Vitals Stat Cards + Weighted Pipeline Forecasting */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* 1: Deal Value & Weighted Forecast */}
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
              {(data as any)?.baseAmount && (data as any)?.baseCurrency && (data as any).baseCurrency !== data?.currency && (
                <div className="text-[11px] text-emerald-800 font-medium mt-1">
                  ≈ {formatAmount((data as any).baseAmount, (data as any).baseCurrency)} {(data as any).baseCurrency}
                </div>
              )}
              {effectiveExpectedValue !== null && (
                <div className="flex items-center gap-1.5 mt-1.5 text-[11px] text-spruce-600">
                  <TrendingUp className="size-3 text-spruce-500" />
                  <span>
                    Weighted:{" "}
                    <strong className="text-spruce-900 font-semibold">
                      {formatAmount(effectiveExpectedValue, data?.currency || 'USD')}
                    </strong>
                  </span>
                  <span className="text-[10px] text-spruce-500">
                    ({effectiveProbability}%)
                  </span>
                </div>
              )}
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
              <div className="mt-1.5 text-[11px] text-spruce-500 flex items-center gap-1">
                <Calendar className="size-3 text-spruce-400" />
                <span>Quarter target</span>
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
              <div className="mt-1.5 text-[11px] text-spruce-500 flex items-center gap-1">
                <Target className="size-3 text-spruce-400" />
                <span>
                  {data?.nextStepDate
                    ? `Due ${formatDateAndTime(data.nextStepDate)}`
                    : "No due date set"}
                </span>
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
          {/* Card 1: Deal Attributes (Collapsible) */}
          <Card className="rounded-[8px] p-0 border-charcoal-100 bg-pure-white shadow-xs overflow-hidden">
            <button
              type="button"
              onClick={() => toggleSection('attributes')}
              className="w-full flex items-center justify-between p-4 border-b border-charcoal-100 bg-pure-white hover:bg-cream-warm/20 transition-colors text-left cursor-pointer"
            >
              <div className="flex items-center gap-2">
                <Briefcase className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Deal Attributes
                </h2>
              </div>
              <ChevronDown
                className={cn(
                  "size-4 text-spruce-500 transition-transform duration-200",
                  openSections.attributes ? "rotate-0" : "-rotate-90"
                )}
              />
            </button>

            {openSections.attributes && (
              <div className="p-4 pt-1 divide-y divide-charcoal-100/70 text-xs">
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
                  <span className="text-spruce-600">Pipeline</span>
                  <span className="font-medium text-spruce-900">
                    {data?.pipeline?.name || "Default"}
                  </span>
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
            )}
          </Card>

          {/* Card 2: Next Action Commitment Card (Collapsible) */}
          <Card className="rounded-[8px] p-0 border-charcoal-100 bg-pure-white shadow-xs overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-charcoal-100 bg-pure-white">
              <button
                type="button"
                onClick={() => toggleSection('nextStep')}
                className="flex items-center gap-2 text-left cursor-pointer flex-1"
              >
                <Target className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Next Step
                </h2>
                <ChevronDown
                  className={cn(
                    "size-4 text-spruce-500 transition-transform duration-200",
                    openSections.nextStep ? "rotate-0" : "-rotate-90"
                  )}
                />
              </button>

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

            {openSections.nextStep && (
              <div className="p-4 pt-3">
                {data?.nextStep ? (
                  <div className="rounded-[6px] border border-charcoal-100 bg-cream-warm/60 p-3.5 space-y-2">
                    <p className="text-xs font-semibold text-spruce-950 leading-relaxed">
                      {data.nextStep}
                    </p>
                    <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-charcoal-200/50">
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
                  <div className="text-center py-4 rounded-[6px] border border-dashed border-charcoal-200 bg-charcoal-mist/40">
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
              </div>
            )}
          </Card>

          {/* Card 3: Contacts & Buying Roles (Collapsible) */}
          <Card className="rounded-[8px] p-0 border-charcoal-100 bg-pure-white shadow-xs overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-charcoal-100 bg-pure-white">
              <button
                type="button"
                onClick={() => toggleSection('contacts')}
                className="flex items-center gap-2 text-left cursor-pointer flex-1"
              >
                <Users className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Contacts & Buying Roles
                </h2>
                <span className="text-[11px] font-mono px-1.5 py-0.2 rounded-full bg-charcoal-mist border border-charcoal-200 text-spruce-600">
                  {data?.contacts?.length || 0}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 text-spruce-500 transition-transform duration-200",
                    openSections.contacts ? "rotate-0" : "-rotate-90"
                  )}
                />
              </button>

              <DealContactUpdate>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-spruce-600 hover:text-spruce-950"
                >
                  <Plus className="size-3 mr-1" />
                  Add
                </Button>
              </DealContactUpdate>
            </div>

            {openSections.contacts && (
              <div className="p-4 pt-3 space-y-2.5">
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
                          <div className="flex items-center gap-1.5 text-[11px] text-spruce-600">
                            <a
                              href={`mailto:${contact.email}`}
                              className="hover:text-spruce-900 hover:underline flex items-center gap-1 truncate"
                            >
                              <Mail className="size-2.5 text-spruce-400" />
                              <span className="truncate">{contact.email}</span>
                            </a>
                            <button
                              type="button"
                              onClick={() => handleCopyEmail(contact.email, contact.id)}
                              className="text-spruce-400 hover:text-spruce-800 transition-colors cursor-pointer"
                              title="Copy email"
                            >
                              {copiedEmailId === contact.id ? (
                                <Check className="size-2.5 text-emerald-600" />
                              ) : (
                                <Copy className="size-2.5" />
                              )}
                            </button>
                          </div>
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
            )}
          </Card>

          {/* Card 4: Associated Companies (Collapsible) */}
          <Card className="rounded-[8px] p-0 border-charcoal-100 bg-pure-white shadow-xs overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-charcoal-100 bg-pure-white">
              <button
                type="button"
                onClick={() => toggleSection('companies')}
                className="flex items-center gap-2 text-left cursor-pointer flex-1"
              >
                <Building2 className="size-4 text-spruce-700" />
                <h2 className="text-sm font-semibold text-spruce-950">
                  Associated Companies
                </h2>
                <span className="text-[11px] font-mono px-1.5 py-0.2 rounded-full bg-charcoal-mist border border-charcoal-200 text-spruce-600">
                  {data?.companies?.length || 0}
                </span>
                <ChevronDown
                  className={cn(
                    "size-4 text-spruce-500 transition-transform duration-200",
                    openSections.companies ? "rotate-0" : "-rotate-90"
                  )}
                />
              </button>

              <DealCompanyUpdate>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-6 px-2 text-xs text-spruce-600 hover:text-spruce-950"
                >
                  <Plus className="size-3 mr-1" />
                  Add
                </Button>
              </DealCompanyUpdate>
            </div>

            {openSections.companies && (
              <div className="p-4 pt-3 space-y-2">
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
            )}
          </Card>

          {/* Card 5: Qualification & Deal Intelligence (Collapsible) */}
          {(data?.primaryUseCase ||
            data?.painDesiredOutcome ||
            data?.urgency ||
            data?.technicalRequirements ||
            data?.engagementType) && (
            <Card className="rounded-[8px] p-0 border-charcoal-100 bg-pure-white shadow-xs overflow-hidden">
              <button
                type="button"
                onClick={() => toggleSection('qualification')}
                className="w-full flex items-center justify-between p-4 border-b border-charcoal-100 bg-pure-white hover:bg-cream-warm/20 transition-colors text-left cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-spruce-700" />
                  <h2 className="text-sm font-semibold text-spruce-950">
                    Deal Qualification
                  </h2>
                </div>
                <ChevronDown
                  className={cn(
                    "size-4 text-spruce-500 transition-transform duration-200",
                    openSections.qualification ? "rotate-0" : "-rotate-90"
                  )}
                />
              </button>

              {openSections.qualification && (
                <div className="p-4 pt-3 space-y-3 text-xs">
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
              )}
            </Card>
          )}

          {/* Custom Property Editor */}
          <CustomPropertyEditor objectType="deal" recordId={Number(params.id)} />
        </div>

        {/* Right Column: Execution Workspace & Engagement Hub */}
        <div className="lg:col-span-8 flex flex-col space-y-4">
          <div className="bg-pure-white rounded-[8px] border border-charcoal-100 p-4 sm:p-5 shadow-xs">
            {/* Unified Workspace Header: Clean Tab Navigation & Sleek Action Cluster */}
            <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-charcoal-100">
              <div className="min-w-0 flex-1 overflow-x-auto no-scrollbar py-0.5">
                <TabLinks
                  className="border-b-0 pb-0"
                  tabs={[
                    { id: DEAL_DETAIL_TABS.ACTIVITIES, label: 'Activities' },
                    { id: DEAL_DETAIL_TABS.AGENT, label: 'Agent Intelligence' },
                    { id: DEAL_DETAIL_TABS.MEETINGS, label: 'Meetings' },
                    { id: DEAL_DETAIL_TABS.WHATSAPP, label: 'WhatsApp' },
                    { id: DEAL_DETAIL_TABS.NOTES, label: 'Notes' },
                    { id: DEAL_DETAIL_TABS.TASKS, label: 'Tasks' },
                    { id: DEAL_DETAIL_TABS.EMAILS, label: 'Emails' },
                    { id: DEAL_DETAIL_TABS.PRODUCTS, label: 'Products' },
                  ]}
                />
              </div>

              {/* Single-Row Action Cluster (strictly non-wrapping & pinned) */}
              <div className="flex items-center gap-1.5 shrink-0 pl-2">
                {/* Follow Record Toggle */}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    if (!validDealId) return;
                    follow.update.mutate({
                      follow: follow.data?.isFollowing !== true,
                    });
                  }}
                  disabled={follow.update.isPending || !validDealId}
                  className={cn(
                    "h-7.5 text-xs px-2.5 rounded-[6px] border transition-all font-[475] flex items-center gap-1.5 cursor-pointer shadow-none active:scale-[0.98]",
                    follow.data?.isFollowing
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100 font-medium"
                      : "bg-pure-white text-spruce-900 border-charcoal-200 hover:bg-charcoal-50"
                  )}
                  title={follow.data?.isFollowing ? "Unfollow deal updates" : "Follow deal updates"}
                >
                  {follow.data?.isFollowing ? (
                    <>
                      <BellOff className="size-3 text-emerald-600" />
                      <span className="hidden sm:inline">Following</span>
                    </>
                  ) : (
                    <>
                      <Bell className="size-3 text-spruce-500" />
                      <span className="hidden sm:inline">Follow</span>
                    </>
                  )}
                </Button>

                {/* Primary Telephony Action: Log Call */}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => setIsLogCallModalOpen(true)}
                  className="h-7.5 text-xs px-2.5 rounded-[6px] bg-pure-white text-spruce-900 border border-charcoal-200 hover:bg-charcoal-50 font-[475] flex items-center gap-1.5 cursor-pointer transition-all shadow-none active:scale-[0.98]"
                >
                  <PhoneCall className="size-3 text-spruce-700" />
                  <span className="hidden sm:inline">Log Call</span>
                </Button>

                {/* Quick New Action Dropdown */}
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      type="button"
                      size="sm"
                      className="h-7.5 text-xs px-3 rounded-[6px] bg-spruce-900 hover:bg-spruce-800 text-pure-white font-medium flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all active:scale-[0.98]"
                    >
                      <Plus className="size-3.5 stroke-[2.4]" />
                      <span>New</span>
                      <ChevronDown className="size-3 opacity-70" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="end"
                    className="w-52 bg-pure-white border border-charcoal-200 shadow-xl p-1.5 rounded-[8px] animate-in fade-in-0 zoom-in-95"
                  >
                    <div className="px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-spruce-mist border-b border-charcoal-100 mb-1">
                      Quick Actions
                    </div>
                    <DropdownMenuItem
                      onClick={() => setIsNoteModalOpen(true)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs text-spruce-800 hover:bg-charcoal-mist hover:text-spruce-950 rounded-[4px] cursor-pointer transition-colors"
                    >
                      <FileText className="size-3.5 text-spruce-600" />
                      <span>Add Note</span>
                    </DropdownMenuItem>

                    <DropdownMenuItem
                      onClick={() => setIsTaskModalOpen(true)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs text-spruce-800 hover:bg-charcoal-mist hover:text-spruce-950 rounded-[4px] cursor-pointer transition-colors"
                    >
                      <CheckSquare className="size-3.5 text-spruce-600" />
                      <span>Create Task</span>
                    </DropdownMenuItem>

                    <div
                      onClick={() => setIsLogCallModalOpen(true)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs text-spruce-800 hover:bg-charcoal-mist hover:text-spruce-950 rounded-[4px] cursor-pointer transition-colors"
                    >
                      <PhoneCall className="size-3.5 text-[#0b363b]" />
                      <span>Log Call</span>
                    </div>

                    <div
                      onClick={() => router.push(`?tab=${DEAL_DETAIL_TABS.EMAILS}`)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs text-spruce-800 hover:bg-charcoal-mist hover:text-spruce-950 rounded-[4px] cursor-pointer transition-colors"
                    >
                      <Mail className="size-3.5 text-spruce-600" />
                      <span>Send Email</span>
                    </div>

                    <div
                      onClick={() => router.push(`?tab=${DEAL_DETAIL_TABS.PRODUCTS}`)}
                      className="w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs text-spruce-800 hover:bg-charcoal-mist hover:text-spruce-950 rounded-[4px] cursor-pointer transition-colors"
                    >
                      <Package className="size-3.5 text-spruce-600" />
                      <span>Add Product</span>
                    </div>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>

            {/* Active Tab View */}
            <div className="min-h-[340px] pt-4">
              {activeTabId === DEAL_DETAIL_TABS.ACTIVITIES && (
                <ActivitiesTab
                  recordId={Number(params.id)}
                  recordName={data?.name}
                  trackableType="Deal"
                />
              )}
              {activeTabId === DEAL_DETAIL_TABS.AGENT && (
                <AgentPanel recordType="deal" recordId={Number(params.id)} />
              )}
              {activeTabId === DEAL_DETAIL_TABS.MEETINGS && (
                <MeetingsTab
                  recordType="deal"
                  recordId={Number(params.id)}
                  recipientEmail={data?.contacts?.[0]?.email}
                  recipientName={
                    data?.contacts?.[0]
                      ? `${data.contacts[0].firstName} ${data.contacts[0].lastName || ''}`.trim()
                      : data?.name
                  }
                />
              )}
              {activeTabId === DEAL_DETAIL_TABS.NOTES && <NotesTab />}
              {activeTabId === DEAL_DETAIL_TABS.EMAILS && <EmailsTab />}
              {activeTabId === DEAL_DETAIL_TABS.TASKS && <TasksTab />}
              {activeTabId === DEAL_DETAIL_TABS.PRODUCTS && <ProductsTab />}
              {activeTabId === DEAL_DETAIL_TABS.WHATSAPP && (
                <WhatsAppChatTab
                  recipientPhone={data?.contacts?.[0]?.contactNumber}
                  dealId={Number(params.id)}
                  recipientName={
                    data?.contacts?.[0]
                      ? `${data.contacts[0].firstName} ${data.contacts[0].lastName || ''}`.trim()
                      : data?.name
                  }
                />
              )}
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

      <ClosedLostModal
        open={isLostModalOpen}
        dealName={data?.name}
        isSubmitting={isUpdatingDeal}
        onClose={() => setIsLostModalOpen(false)}
        onConfirm={handleConfirmLost}
      />

      <LogCallModal
        open={isLogCallModalOpen}
        onClose={() => setIsLogCallModalOpen(false)}
        defaultValues={{
          dealId: Number(params.id),
          dealName: data?.name,
          contactId: data?.contacts?.[0]?.id,
          contactName: data?.contacts?.[0]
            ? `${data.contacts[0].firstName || ''} ${data.contacts[0].lastName || ''}`.trim()
            : undefined,
          phoneNumber: (data?.contacts?.[0] as any)?.phone,
        }}
      />

      <ErpnextExportModal
        isOpen={isErpnextModalOpen}
        onClose={() => setIsErpnextModalOpen(false)}
        dealId={Number(params.id)}
        dealName={data?.name || "Deal"}
        dealAmount={data?.amount}
        currency={data?.currency || "USD"}
        defaultCustomerName={
          data?.companies?.[0]?.name ||
          (data?.contacts?.[0]
            ? `${data.contacts[0].firstName || ''} ${data.contacts[0].lastName || ''}`.trim()
            : undefined)
        }
        onSuccess={() => {
          queryClient.invalidateQueries({ queryKey: ["deal-detail", Number(params.id)] });
        }}
      />

      <NoteForm
        open={isNoteModalOpen}
        onOpenChange={setIsNoteModalOpen}
      />

      <TaskCreate
        open={isTaskModalOpen}
        onOpenChange={setIsTaskModalOpen}
      />

      <ConfirmDialog
        open={confirmArchiveOpen}
        onOpenChange={setConfirmArchiveOpen}
        title="Archive deal?"
        description={`${data?.name ?? "This deal"} will be moved to Archived. You can restore it anytime from Deals → Archived.`}
        confirmLabel="Archive"
        variant="default"
        isPending={isArchiving}
        onConfirm={() =>
          archiveDeal(Number(params.id), {
            onSuccess: () => router.push(ROUTES.DEALS.url),
          })
        }
      />
    </div>
  );
};

export default DealsDetail;
