'use client';

import React, { useEffect, useState } from 'react';
import {
  AlignLeft,
  Calendar,
  ChevronDown,
  Hash,
  Mail,
  Phone,
  Plus,
  Trash2,
  Type,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import {
  FORM_FIELD_TYPE_DESCRIPTIONS,
  FORM_FIELD_TYPE_LABELS,
  FormFieldItem,
  FormFieldType,
} from '@/services/forms/iforms-service';

interface AddFieldModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingField?: FormFieldItem | null;
  onSave: (field: FormFieldItem) => void;
}

const FIELD_TYPES: FormFieldType[] = [
  'SHORT_TEXT',
  'LONG_TEXT',
  'EMAIL',
  'PHONE',
  'NUMBER',
  'DATE',
  'DROPDOWN',
];

const FIELD_ICONS: Record<FormFieldType, React.ComponentType<{ className?: string }>> = {
  SHORT_TEXT: Type,
  LONG_TEXT: AlignLeft,
  EMAIL: Mail,
  PHONE: Phone,
  NUMBER: Hash,
  DATE: Calendar,
  DROPDOWN: ChevronDown,
};

export const AddFieldModal: React.FC<AddFieldModalProps> = ({
  open,
  onOpenChange,
  editingField,
  onSave,
}) => {
  const [type, setType] = useState<FormFieldType>('SHORT_TEXT');
  const [label, setLabel] = useState('');
  const [placeholder, setPlaceholder] = useState('');
  const [required, setRequired] = useState(false);
  const [options, setOptions] = useState<string[]>(['Option 1', 'Option 2']);

  useEffect(() => {
    if (!open) return;
    if (editingField) {
      setType(editingField.type);
      setLabel(editingField.label);
      setPlaceholder(editingField.placeholder || '');
      setRequired(Boolean(editingField.required));
      setOptions(
        editingField.options && editingField.options.length > 0
          ? editingField.options
          : ['Option 1', 'Option 2'],
      );
    } else {
      setType('SHORT_TEXT');
      setLabel('');
      setPlaceholder('');
      setRequired(false);
      setOptions(['Option 1', 'Option 2']);
    }
  }, [open, editingField]);

  const handleSave = () => {
    const trimmedLabel = label.trim();
    if (!trimmedLabel) return;
    const cleanedOptions =
      type === 'DROPDOWN'
        ? options.map((o) => o.trim()).filter(Boolean)
        : null;

    onSave({
      id: editingField?.id,
      type,
      label: trimmedLabel,
      placeholder: placeholder.trim() || null,
      required,
      options: cleanedOptions,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[460px] bg-pure-white border-charcoal-100">
        <DialogHeader>
          <DialogTitle className="text-base font-semibold text-spruce-900">
            {editingField ? 'Edit Field' : 'Add Field'}
          </DialogTitle>
          <DialogDescription className="text-xs text-spruce-600">
            Configure the field properties and settings.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-2">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-spruce-900">
              Field Type
            </Label>
            <Select
              value={type}
              onValueChange={(v) => setType(v as FormFieldType)}
            >
              <SelectTrigger className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {FIELD_TYPES.map((t) => {
                  const Icon = FIELD_ICONS[t];
                  return (
                    <SelectItem key={t} value={t} className="text-xs">
                      <span className="inline-flex items-center gap-2">
                        <Icon className="size-3.5 text-spruce-600" />
                        <span>{FORM_FIELD_TYPE_LABELS[t]}</span>
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
            <p className="text-[11px] text-spruce-500">
              {FORM_FIELD_TYPE_DESCRIPTIONS[type]}
            </p>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="form-field-label" className="text-xs font-semibold text-spruce-900">
              Field Label <span className="text-rose-600">*</span>
            </Label>
            <Input
              id="form-field-label"
              placeholder="Enter field label"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              maxLength={180}
              className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="form-field-placeholder" className="text-xs font-semibold text-spruce-900">
              Placeholder Text
            </Label>
            <Input
              id="form-field-placeholder"
              placeholder="Enter text"
              value={placeholder}
              onChange={(e) => setPlaceholder(e.target.value)}
              maxLength={240}
              className="h-9 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
            />
          </div>

          {type === 'DROPDOWN' && (
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between">
                <Label className="text-xs font-semibold text-spruce-900">
                  Dropdown Options
                </Label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    setOptions((prev) => [...prev, `Option ${prev.length + 1}`])
                  }
                  className="h-7 px-2 text-[11px] text-spruce-700"
                >
                  <Plus className="size-3 mr-1" />
                  Add Option
                </Button>
              </div>
              <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center gap-1.5">
                    <Input
                      value={opt}
                      onChange={(e) =>
                        setOptions((prev) =>
                          prev.map((item, i) => (i === idx ? e.target.value : item)),
                        )
                      }
                      placeholder={`Option ${idx + 1}`}
                      className="h-8 text-xs bg-pure-white border-charcoal-200 rounded-[4px]"
                    />
                    {options.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="size-8 text-rose-600 hover:bg-rose-50 shrink-0"
                        onClick={() =>
                          setOptions((prev) => prev.filter((_, i) => i !== idx))
                        }
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <label className="flex items-center gap-2 pt-1 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={required}
              onChange={(e) => setRequired(e.target.checked)}
              className="size-4 rounded border-charcoal-300 accent-spruce-900"
            />
            <span className="text-xs font-medium text-spruce-800">
              Required field
            </span>
          </label>
        </div>

        <DialogFooter className="gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => onOpenChange(false)}
            className="h-9 px-4 text-xs border-charcoal-200 rounded-[4px]"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={!label.trim()}
            onClick={handleSave}
            className="h-9 px-4 bg-spruce-900 hover:bg-spruce-800 text-pure-white text-xs font-semibold rounded-[4px]"
          >
            {editingField ? 'Save Field' : 'Add Field'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
