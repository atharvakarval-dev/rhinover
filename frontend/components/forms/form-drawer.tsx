'use client';

import React, { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ImagePlus,
  Pencil,
  Plus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { AddFieldModal } from './add-field-modal';
import { SmartFormHeader } from './smart-form-header';
import {
  FORM_FIELD_TYPE_LABELS,
  FormFieldItem,
  FormItem,
  FormLogoPlacement,
  LOGO_PLACEMENT_LABELS,
  LogoAnalysisMeta,
} from '@/services/forms/iforms-service';
import {
  useCreateFormMutation,
  useUpdateFormMutation,
} from '@/hooks/http-api/forms/useFormsApi';
import { analyzeLogoImage, pickSmartPlacement } from '@/lib/smart-logo-layout';

interface FormDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingForm?: FormItem | null;
}

const PLACEMENTS: FormLogoPlacement[] = [
  'AUTO',
  'INLINE_LEFT',
  'STACKED_LEFT',
  'CENTERED_TOP',
  'SPLIT_HEADER',
];

export const FormDrawer: React.FC<FormDrawerProps> = ({
  open,
  onOpenChange,
  editingForm,
}) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [fields, setFields] = useState<FormFieldItem[]>([]);
  const [designOpen, setDesignOpen] = useState(false);

  const [brandColor, setBrandColor] = useState('#032125');
  const [brandForegroundColor, setBrandForegroundColor] = useState('#ffffff');
  const [backgroundColor, setBackgroundColor] = useState('#ffffff');
  const [logoUrl, setLogoUrl] = useState<string>('');
  const [logoPlacement, setLogoPlacement] = useState<FormLogoPlacement>('AUTO');
  const [logoMeta, setLogoMeta] = useState<LogoAnalysisMeta | null>(null);
  const [createLeadOnSubmit, setCreateLeadOnSubmit] = useState(true);
  const [analyzingLogo, setAnalyzingLogo] = useState(false);

  const [fieldModalOpen, setFieldModalOpen] = useState(false);
  const [editingFieldIndex, setEditingFieldIndex] = useState<number | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const createMutation = useCreateFormMutation();
  const updateMutation = useUpdateFormMutation();
  const isSubmitting = createMutation.isPending || updateMutation.isPending;

  useEffect(() => {
    if (!open) return;
    if (editingForm) {
      setTitle(editingForm.title);
      setDescription(editingForm.description || '');
      setFields(editingForm.fields || []);
      setBrandColor(editingForm.brandColor || '#032125');
      setBrandForegroundColor(editingForm.brandForegroundColor || '#ffffff');
      setBackgroundColor(editingForm.backgroundColor || '#ffffff');
      setLogoUrl(editingForm.logoUrl || '');
      setLogoPlacement(editingForm.logoPlacement || 'AUTO');
      setLogoMeta(editingForm.logoMeta || null);
      setCreateLeadOnSubmit(editingForm.createLeadOnSubmit ?? true);
      setDesignOpen(Boolean(editingForm.logoUrl));
    } else {
      setTitle('');
      setDescription('');
      setFields([]);
      setBrandColor('#032125');
      setBrandForegroundColor('#ffffff');
      setBackgroundColor('#ffffff');
      setLogoUrl('');
      setLogoPlacement('AUTO');
      setLogoMeta(null);
      setCreateLeadOnSubmit(true);
      setDesignOpen(false);
    }
  }, [open, editingForm]);

  const runLogoAnalysis = async (src: string, nextBrandColor = brandColor) => {
    if (!src.trim()) {
      setLogoMeta(null);
      return;
    }
    setAnalyzingLogo(true);
    try {
      const meta = await analyzeLogoImage(src, title, description, nextBrandColor);
      setLogoMeta(meta);
    } finally {
      setAnalyzingLogo(false);
    }
  };

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file (PNG, JPG, SVG, WebP)');
      return;
    }
    if (file.size > 1.5 * 1024 * 1024) {
      toast.error('Logo must be under 1.5 MB');
      return;
    }
    const reader = new FileReader();
    reader.onload = async () => {
      const dataUrl = String(reader.result || '');
      setLogoUrl(dataUrl);
      setLogoPlacement('AUTO');
      await runLogoAnalysis(dataUrl);
      toast.success('Brand logo analyzed — smart placement applied');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveField = (field: FormFieldItem) => {
    if (editingFieldIndex !== null) {
      setFields((prev) =>
        prev.map((f, idx) =>
          idx === editingFieldIndex ? { ...field, sequenceNo: idx } : f,
        ),
      );
      setEditingFieldIndex(null);
    } else {
      setFields((prev) => [...prev, { ...field, sequenceNo: prev.length }]);
    }
  };

  const moveField = (index: number, direction: -1 | 1) => {
    const nextIdx = index + direction;
    if (nextIdx < 0 || nextIdx >= fields.length) return;
    setFields((prev) => {
      const copy = [...prev];
      const [moved] = copy.splice(index, 1);
      copy.splice(nextIdx, 0, moved);
      return copy.map((f, i) => ({ ...f, sequenceNo: i }));
    });
  };

  const liveSmart = logoUrl
    ? pickSmartPlacement(logoMeta, title, description, brandColor)
    : null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      toast.error('Please enter a form title');
      return;
    }
    if (fields.length === 0) {
      toast.error('Add at least one field to create the form');
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim() || null,
      brandColor,
      brandForegroundColor,
      backgroundColor,
      logoUrl: logoUrl.trim() || null,
      logoPlacement,
      logoMeta: logoUrl.trim() ? logoMeta : null,
      createLeadOnSubmit,
      fields: fields.map((f, idx) => ({
        type: f.type,
        label: f.label,
        placeholder: f.placeholder || null,
        required: Boolean(f.required),
        options: f.type === 'DROPDOWN' ? f.options || [] : null,
        sequenceNo: idx,
      })),
    };

    try {
      if (editingForm) {
        await updateMutation.mutateAsync({ id: editingForm.id, payload });
        toast.success('Form updated successfully');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Form created successfully');
      }
      onOpenChange(false);
    } catch (error: any) {
      const msg =
        error?.response?.data?.message ||
        error?.message ||
        'Failed to save form';
      toast.error(Array.isArray(msg) ? msg.join(', ') : msg);
    }
  };

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange}>
        <SheetContent
          side="right"
          className="w-full sm:max-w-[500px] p-0 flex flex-col gap-0 border-l border-charcoal-100 bg-pure-white"
        >
          <SheetHeader className="px-6 py-4 bg-spruce-900 text-pure-white border-b border-spruce-800">
            <SheetTitle className="text-base font-semibold text-pure-white">
              {editingForm ? 'Edit Form' : 'Create Form'}
            </SheetTitle>
            <SheetDescription className="text-xs text-spruce-200">
              Build a branded lead capture form with intelligent logo placement.
            </SheetDescription>
          </SheetHeader>

          <form
            onSubmit={handleSubmit}
            className="flex-1 overflow-y-auto px-6 py-5 space-y-5"
          >
            {/* Title */}
            <div className="space-y-1.5">
              <Label htmlFor="form-title" className="text-xs font-semibold text-spruce-900">
                Title <span className="text-rose-600">*</span>
              </Label>
              <Input
                id="form-title"
                placeholder="Enter form title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={180}
                className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
                required
              />
            </div>

            {/* Description */}
            <div className="space-y-1.5">
              <Label htmlFor="form-desc" className="text-xs font-semibold text-spruce-900">
                Description
              </Label>
              <Input
                id="form-desc"
                placeholder="Enter form description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
              />
            </div>

            {/* Form Fields */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-spruce-900">
                  Form Fields
                </Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setEditingFieldIndex(null);
                    setFieldModalOpen(true);
                  }}
                  className="h-8 px-3 text-xs font-medium border-charcoal-200 rounded-[4px] inline-flex items-center gap-1"
                >
                  <Plus className="size-3.5" />
                  Add Field
                </Button>
              </div>

              {fields.length === 0 ? (
                <div className="rounded-[4px] border border-dashed border-charcoal-200 py-8 px-4 text-center text-xs text-spruce-500">
                  Add at least one field to create the form
                </div>
              ) : (
                <div className="space-y-2">
                  {fields.map((field, idx) => (
                    <div
                      key={`${field.label}-${idx}`}
                      className="flex items-center justify-between gap-2 px-3 py-2 rounded-[4px] border border-charcoal-100 bg-[#faf8f2]/60"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-spruce-900 truncate">
                          {field.label}
                          {field.required && (
                            <span className="text-rose-600 ml-1">*</span>
                          )}
                        </div>
                        <div className="text-[10.5px] text-spruce-500">
                          {FORM_FIELD_TYPE_LABELS[field.type]}
                          {field.placeholder ? ` • "${field.placeholder}"` : ''}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0">
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 text-spruce-500"
                          disabled={idx === 0}
                          onClick={() => moveField(idx, -1)}
                        >
                          <ArrowUp className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 text-spruce-500"
                          disabled={idx === fields.length - 1}
                          onClick={() => moveField(idx, 1)}
                        >
                          <ArrowDown className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 text-spruce-600"
                          onClick={() => {
                            setEditingFieldIndex(idx);
                            setFieldModalOpen(true);
                          }}
                        >
                          <Pencil className="size-3" />
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-7 text-rose-600 hover:bg-rose-50"
                          onClick={() =>
                            setFields((prev) => prev.filter((_, i) => i !== idx))
                          }
                        >
                          <Trash2 className="size-3" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Design & Smart Brand Logo Collapsible */}
            <div className="rounded-[4px] border border-charcoal-100 overflow-hidden">
              <button
                type="button"
                onClick={() => setDesignOpen((v) => !v)}
                className="w-full px-4 py-3 flex items-center justify-between text-left bg-[#faf8f2]/70 hover:bg-[#faf8f2] transition-colors cursor-pointer"
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xs font-semibold text-spruce-900">
                    Design
                  </span>
                  <span className="text-[11px] text-spruce-500 truncate">
                    Logo placement &amp; colors the published form is rendered with
                  </span>
                </div>
                {designOpen ? (
                  <ChevronUp className="size-4 text-spruce-500 shrink-0" />
                ) : (
                  <ChevronDown className="size-4 text-spruce-500 shrink-0" />
                )}
              </button>

              {designOpen && (
                <div className="p-4 space-y-4 border-t border-charcoal-100 bg-pure-white">
                  {/* Live Header Preview */}
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[10.5px] font-semibold uppercase tracking-wider text-spruce-500">
                        Live Header Preview
                      </span>
                      {logoUrl && liveSmart && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-[3px]">
                          <Sparkles className="size-2.5" />
                          {logoPlacement === 'AUTO'
                            ? `Auto: ${LOGO_PLACEMENT_LABELS[liveSmart.placement]}`
                            : LOGO_PLACEMENT_LABELS[logoPlacement]}
                        </span>
                      )}
                    </div>
                    <div className="rounded-[6px] overflow-hidden border border-charcoal-100 shadow-2xs">
                      <SmartFormHeader
                        title={title || 'Contact Our Team'}
                        description={description || 'Share a few details and we will reach out shortly.'}
                        logoUrl={logoUrl || null}
                        logoPlacement={logoPlacement}
                        logoMeta={logoMeta}
                        brandColor={brandColor}
                        brandForegroundColor={brandForegroundColor}
                        compact
                      />
                    </div>
                  </div>

                  {/* Brand Logo Upload + Smart Placement */}
                  <div className="space-y-2">
                    <Label className="text-xs font-semibold text-spruce-900">
                      Brand Logo
                    </Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleLogoFileChange}
                    />
                    <div className="flex items-center gap-2">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => fileInputRef.current?.click()}
                        className="h-8 px-3 text-xs border-charcoal-200 rounded-[4px] inline-flex items-center gap-1.5 shrink-0"
                      >
                        <ImagePlus className="size-3.5" />
                        Upload Logo
                      </Button>
                      <Input
                        placeholder="or paste logo image URL..."
                        value={logoUrl.startsWith('data:') ? '' : logoUrl}
                        onChange={(e) => setLogoUrl(e.target.value)}
                        onBlur={(e) => {
                          if (e.target.value.trim()) {
                            runLogoAnalysis(e.target.value.trim());
                          }
                        }}
                        className="h-8 text-xs border-charcoal-200 rounded-[4px]"
                      />
                      {logoUrl && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          className="size-8 text-rose-600 shrink-0"
                          title="Remove logo"
                          onClick={() => {
                            setLogoUrl('');
                            setLogoMeta(null);
                          }}
                        >
                          <X className="size-3.5" />
                        </Button>
                      )}
                    </div>

                    {logoUrl && (
                      <div className="space-y-2 pt-1">
                        <div className="space-y-1">
                          <Label className="text-[11px] font-medium text-spruce-700">
                            Logo Placement
                          </Label>
                          <Select
                            value={logoPlacement}
                            onValueChange={(v) =>
                              setLogoPlacement(v as FormLogoPlacement)
                            }
                          >
                            <SelectTrigger className="h-8 text-xs bg-pure-white border-charcoal-200 rounded-[4px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {PLACEMENTS.map((p) => (
                                <SelectItem key={p} value={p} className="text-xs">
                                  {LOGO_PLACEMENT_LABELS[p]}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="rounded-[4px] bg-emerald-50/70 border border-emerald-200/80 px-3 py-2 text-[11px] text-emerald-900 flex items-start gap-2">
                          <Sparkles className="size-3.5 text-emerald-700 shrink-0 mt-0.5" />
                          <span>
                            {analyzingLogo
                              ? 'Analyzing logo dimensions & contrast...'
                              : liveSmart?.rationale || 'Logo placement ready.'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Brand Color */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-spruce-900">
                      Brand Color
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={brandColor}
                        onChange={(e) => {
                          setBrandColor(e.target.value);
                          if (logoUrl) runLogoAnalysis(logoUrl, e.target.value);
                        }}
                        className="h-9 w-12 rounded-[4px] border border-charcoal-200 cursor-pointer p-0.5 bg-pure-white"
                      />
                      <Input
                        value={brandColor}
                        onChange={(e) => setBrandColor(e.target.value)}
                        onBlur={(e) => {
                          if (logoUrl) runLogoAnalysis(logoUrl, e.target.value);
                        }}
                        className="h-9 text-xs font-mono border-charcoal-200 rounded-[4px]"
                      />
                    </div>
                    <p className="text-[11px] text-spruce-500">
                      Headings, buttons and other brand-colored surfaces
                    </p>
                  </div>

                  {/* Brand Foreground Color */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-spruce-900">
                      Brand Foreground Color
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={brandForegroundColor}
                        onChange={(e) => setBrandForegroundColor(e.target.value)}
                        className="h-9 w-12 rounded-[4px] border border-charcoal-200 cursor-pointer p-0.5 bg-pure-white"
                      />
                      <Input
                        value={brandForegroundColor}
                        onChange={(e) => setBrandForegroundColor(e.target.value)}
                        className="h-9 text-xs font-mono border-charcoal-200 rounded-[4px]"
                      />
                    </div>
                    <p className="text-[11px] text-spruce-500">
                      Text and icons drawn on top of the brand color
                    </p>
                  </div>

                  {/* Form Background Color */}
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-spruce-900">
                      Form Background Color
                    </Label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-9 w-12 rounded-[4px] border border-charcoal-200 cursor-pointer p-0.5 bg-pure-white"
                      />
                      <Input
                        value={backgroundColor}
                        onChange={(e) => setBackgroundColor(e.target.value)}
                        className="h-9 text-xs font-mono border-charcoal-200 rounded-[4px]"
                      />
                    </div>
                    <p className="text-[11px] text-spruce-500">
                      The page behind the form
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Auto-create CRM Lead toggle */}
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={createLeadOnSubmit}
                onChange={(e) => setCreateLeadOnSubmit(e.target.checked)}
                className="size-4 rounded border-charcoal-300 accent-spruce-900"
              />
              <span className="text-xs font-medium text-spruce-800">
                Automatically create a CRM Lead when someone submits this form
              </span>
            </label>

            <Button
              type="submit"
              disabled={isSubmitting || fields.length === 0 || !title.trim()}
              className="w-full h-10 bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-semibold rounded-[4px] cursor-pointer"
            >
              {isSubmitting
                ? 'Saving...'
                : editingForm
                  ? 'Save Changes'
                  : 'Create'}
            </Button>
          </form>
        </SheetContent>
      </Sheet>

      <AddFieldModal
        open={fieldModalOpen}
        onOpenChange={setFieldModalOpen}
        editingField={editingFieldIndex !== null ? fields[editingFieldIndex] : null}
        onSave={handleSaveField}
      />
    </>
  );
};
