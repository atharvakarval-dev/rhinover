'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  Inbox,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { FormDrawer } from '@/components/forms/form-drawer';
import { ConfirmDialog } from '@/components/common/confirm-dialog';
import {
  FORM_STATUS_LABELS,
  FormItem,
  FormStatus,
} from '@/services/forms/iforms-service';
import {
  useDeleteFormMutation,
  useFormsListApi,
  useFormSubmissionsApi,
  useUpdateFormMutation,
} from '@/hooks/http-api/forms/useFormsApi';

const statusBadgeClass: Record<FormStatus, string> = {
  DRAFT: 'bg-charcoal-50 text-spruce-700 border-charcoal-200',
  PUBLISHED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  ARCHIVED: 'bg-amber-50 text-amber-800 border-amber-200',
};

export default function FormsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingForm, setEditingForm] = useState<FormItem | null>(null);
  const [pendingDeleteForm, setPendingDeleteForm] = useState<FormItem | null>(null);
  const [submissionsForm, setSubmissionsForm] = useState<FormItem | null>(null);

  const { data, isLoading, isError } = useFormsListApi({
    page,
    limit: 10,
    search: search.trim() || undefined,
  });

  const { data: submissionsData, isLoading: submissionsLoading } =
    useFormSubmissionsApi(submissionsForm?.id ?? null);

  const updateMutation = useUpdateFormMutation();
  const deleteMutation = useDeleteFormMutation();

  const items = data?.items || [];
  const meta = data?.meta || { total: 0, page: 1, limit: 10, totalPages: 0 };

  const handleCreate = () => {
    setEditingForm(null);
    setDrawerOpen(true);
  };

  const handleEdit = (form: FormItem) => {
    setEditingForm(form);
    setDrawerOpen(true);
  };

  const handleTogglePublish = async (form: FormItem) => {
    const nextStatus: FormStatus =
      form.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED';
    try {
      await updateMutation.mutateAsync({
        id: form.id,
        payload: { status: nextStatus },
      });
      toast.success(
        nextStatus === 'PUBLISHED' ? 'Form published' : 'Form moved to draft',
      );
    } catch {
      toast.error('Failed to update form status');
    }
  };

  const handleCopyLink = (form: FormItem) => {
    const url = `${window.location.origin}/forms/p/${form.slug}`;
    navigator.clipboard.writeText(url).then(
      () => toast.success('Public form link copied'),
      () => toast.error('Could not copy link'),
    );
  };

  const handleDelete = (form: FormItem) => {
    setPendingDeleteForm(form);
  };

  const confirmDeleteForm = async () => {
    if (!pendingDeleteForm) return;
    try {
      await deleteMutation.mutateAsync(pendingDeleteForm.id);
      toast.success('Form deleted');
    } catch {
      toast.error('Failed to delete form');
    } finally {
      setPendingDeleteForm(null);
    }
  };

  return (
    <div className="w-full max-w-[1680px] mx-auto space-y-5 pb-12">
      {/* Header / Search + Create */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-sm">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3.5 text-spruce-500 pointer-events-none" />
          <Input
            type="search"
            placeholder="Search forms by title or description"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="h-9 pl-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
          />
        </div>

        <Button
          onClick={handleCreate}
          className="h-9 px-3.5 bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-semibold rounded-[4px] inline-flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
          title="Create Form"
        >
          <Plus className="size-4" />
          <span>Create Form</span>
        </Button>
      </div>

      {/* Table */}
      <div className="bg-pure-white rounded-[4px] border border-charcoal-100 shadow-2xs overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[740px]">
          <thead>
            <tr className="border-b border-charcoal-100 bg-[#faf8f2] text-[11px] font-semibold uppercase tracking-wider text-spruce-700">
              <th className="py-3 px-4">Title</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Submissions</th>
              <th className="py-3 px-4">Created At</th>
              <th className="py-3 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-charcoal-100/70 text-xs">
            {isLoading && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-spruce-500">
                  Loading forms...
                </td>
              </tr>
            )}

            {isError && !isLoading && (
              <tr>
                <td colSpan={6} className="py-12 text-center text-rose-600">
                  Failed to load forms. Please try again.
                </td>
              </tr>
            )}

            {!isLoading && !isError && items.length === 0 && (
              <tr>
                <td colSpan={6} className="py-14 text-center text-spruce-500">
                  No results.
                </td>
              </tr>
            )}

            {!isLoading &&
              !isError &&
              items.map((form) => (
                <tr
                  key={form.id}
                  className="hover:bg-[#faf8f2]/60 transition-colors"
                >
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-2.5">
                      <div
                        className="size-7 rounded-[4px] border border-charcoal-100 flex items-center justify-center shrink-0 overflow-hidden"
                        style={{ backgroundColor: form.brandColor || '#032125' }}
                      >
                        {form.logoUrl ? (
                          <img
                            src={form.logoUrl}
                            alt=""
                            className="size-5 object-contain"
                          />
                        ) : (
                          <FileText
                            className="size-3.5"
                            style={{ color: form.brandForegroundColor || '#ffffff' }}
                          />
                        )}
                      </div>
                      <div>
                        <div className="font-semibold text-spruce-900">
                          {form.title}
                        </div>
                        <div className="text-[10.5px] text-spruce-500">
                          {form.fields?.length || 0} fields
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-spruce-600 max-w-xs truncate">
                    {form.description || '—'}
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-[3px] border text-[11px] font-semibold ${statusBadgeClass[form.status]}`}
                    >
                      {FORM_STATUS_LABELS[form.status]}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() => setSubmissionsForm(form)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-spruce-700 hover:text-spruce-900 hover:underline cursor-pointer"
                    >
                      <Inbox className="size-3.5 text-spruce-500" />
                      {form.submissionCount || 0}
                    </button>
                  </td>
                  <td className="py-3 px-4 text-spruce-600 whitespace-nowrap">
                    {new Date(form.createdAt).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-spruce-600 hover:text-spruce-900"
                        title={
                          form.status === 'PUBLISHED'
                            ? 'Unpublish form'
                            : 'Publish form'
                        }
                        onClick={() => handleTogglePublish(form)}
                      >
                        <Globe
                          className={`size-3.5 ${
                            form.status === 'PUBLISHED' ? 'text-emerald-600' : ''
                          }`}
                        />
                      </Button>
                      {form.status === 'PUBLISHED' && (
                        <>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="size-7 text-spruce-600 hover:text-spruce-900"
                            title="Copy public link"
                            onClick={() => handleCopyLink(form)}
                          >
                            <Copy className="size-3.5" />
                          </Button>
                          <a
                            href={`/forms/p/${form.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center size-7 rounded-md text-spruce-600 hover:text-spruce-900 hover:bg-accent"
                            title="Open public form"
                          >
                            <ExternalLink className="size-3.5" />
                          </a>
                        </>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-spruce-600 hover:text-spruce-900"
                        title="Edit form"
                        onClick={() => handleEdit(form)}
                      >
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                        title="Delete form"
                        onClick={() => handleDelete(form)}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-spruce-600">
        <div>
          Page {meta.totalPages === 0 ? 1 : meta.page} of {meta.totalPages} ({meta.total} total items)
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={meta.page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="h-8 px-3 text-xs rounded-[4px] border-charcoal-200"
          >
            <ChevronLeft className="size-3.5 mr-1" />
            Previous
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={meta.totalPages === 0 || meta.page >= meta.totalPages}
            onClick={() => setPage((p) => p + 1)}
            className="h-8 px-3 text-xs rounded-[4px] border-charcoal-200"
          >
            Next
            <ChevronRight className="size-3.5 ml-1" />
          </Button>
        </div>
      </div>

      {/* Create / Edit Form Drawer */}
      <FormDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        editingForm={editingForm}
      />

      {/* Submissions Drawer */}
      <Sheet
        open={Boolean(submissionsForm)}
        onOpenChange={(open) => !open && setSubmissionsForm(null)}
      >
        <SheetContent
          side="right"
          className="w-full sm:max-w-[520px] p-0 flex flex-col gap-0 border-l border-charcoal-100 bg-pure-white"
        >
          <SheetHeader className="px-6 py-4 bg-spruce-900 text-pure-white">
            <SheetTitle className="text-base font-semibold text-pure-white">
              Submissions — {submissionsForm?.title}
            </SheetTitle>
            <SheetDescription className="text-xs text-spruce-200">
              {submissionsData?.meta.total ?? 0} total responses captured
            </SheetDescription>
          </SheetHeader>
          <div className="flex-1 overflow-y-auto p-5 space-y-3">
            {submissionsLoading && (
              <p className="text-xs text-spruce-500">Loading submissions...</p>
            )}
            {!submissionsLoading &&
              (submissionsData?.items.length || 0) === 0 && (
                <p className="text-xs text-spruce-500">
                  No submissions yet. Publish this form and share its public link.
                </p>
              )}
            {!submissionsLoading &&
              submissionsData?.items.map((sub) => (
                <div
                  key={sub.id}
                  className="p-3.5 rounded-[4px] border border-charcoal-100 bg-[#faf8f2]/50 space-y-2 text-xs"
                >
                  <div className="flex items-center justify-between text-[11px] text-spruce-500">
                    <span>#{sub.id}</span>
                    <span>{new Date(sub.createdAt).toLocaleString()}</span>
                  </div>
                  <div className="space-y-1">
                    {Object.entries(sub.data || {}).map(([key, value]) => (
                      <div key={key} className="flex gap-2">
                        <span className="font-semibold text-spruce-800 shrink-0">
                          {key}:
                        </span>
                        <span className="text-spruce-700 break-words">
                          {String(value ?? '—')}
                        </span>
                      </div>
                    ))}
                  </div>
                  {sub.leadId && (
                    <div className="pt-1 text-[10.5px] font-semibold text-emerald-700">
                      Linked CRM Lead #{sub.leadId}
                    </div>
                  )}
                </div>
              ))}
          </div>
        </SheetContent>
      </Sheet>

      <ConfirmDialog
        open={!!pendingDeleteForm}
        onOpenChange={(open) => {
          if (!open) setPendingDeleteForm(null);
        }}
        title="Delete form?"
        description={`"${pendingDeleteForm?.title ?? ''}" and its fields will be deleted. This action cannot be undone.`}
        confirmLabel="Delete"
        variant="destructive"
        isPending={deleteMutation.isPending}
        onConfirm={confirmDeleteForm}
      />
    </div>
  );
}
