'use client';

import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { CheckCircle2, Loader2 } from 'lucide-react';
import { SmartFormHeader } from '@/components/forms/smart-form-header';
import {
  fetchPublicFormService,
  submitPublicFormService,
} from '@/services/forms/forms-service';
import { FormItem } from '@/services/forms/iforms-service';

export default function PublicFormPage() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug || '';

  const [form, setForm] = useState<FormItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [values, setValues] = useState<Record<string, any>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (!slug) return;
    let active = true;
    setLoading(true);
    fetchPublicFormService(slug)
      .then((res) => {
        if (!active) return;
        setForm(res);
        setError(null);
      })
      .catch(() => {
        if (!active) return;
        setError('This form is unavailable or has not been published yet.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form) return;
    setSubmitting(true);
    setError(null);
    try {
      await submitPublicFormService(form.slug, values);
      setSubmitted(true);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        'Could not submit form. Please try again.';
      setError(Array.isArray(msg) ? msg.join(', ') : msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f6f4]">
        <Loader2 className="size-6 animate-spin text-spruce-700" />
      </div>
    );
  }

  if (!form) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f6f4] p-6">
        <div className="max-w-md w-full bg-pure-white rounded-lg border border-charcoal-100 p-8 text-center space-y-2 shadow-sm">
          <h1 className="text-lg font-semibold text-spruce-900">
            Form Not Found
          </h1>
          <p className="text-sm text-spruce-600">
            {error || 'This form is no longer accepting responses.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen py-10 px-4 flex items-start justify-center"
      style={{ backgroundColor: form.backgroundColor || '#ffffff' }}
    >
      <div className="w-full max-w-xl rounded-xl border border-charcoal-100 bg-pure-white shadow-sm overflow-hidden">
        <SmartFormHeader
          title={form.title}
          description={form.description}
          logoUrl={form.logoUrl}
          logoPlacement={form.logoPlacement}
          logoMeta={form.logoMeta}
          brandColor={form.brandColor}
          brandForegroundColor={form.brandForegroundColor}
        />

        {submitted ? (
          <div className="p-10 text-center space-y-3">
            <CheckCircle2 className="size-10 mx-auto text-emerald-600" />
            <h2 className="text-lg font-semibold text-spruce-900">
              Thank you!
            </h2>
            <p className="text-sm text-spruce-600">
              Your response has been received. Our team will get back to you soon.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="p-6 sm:p-7 space-y-4">
            {error && (
              <div className="rounded-md bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
                {error}
              </div>
            )}

            {(form.fields || []).map((field, idx) => {
              const val = values[field.label] ?? '';
              const setVal = (v: string) =>
                setValues((prev) => ({ ...prev, [field.label]: v }));
              const inputClass =
                'w-full rounded-md border border-charcoal-200 bg-pure-white px-3 py-2 text-sm text-spruce-900 focus:outline-none focus:ring-2 focus:ring-spruce-700/30';

              return (
                <div key={field.id ?? idx} className="space-y-1.5">
                  <label className="block text-xs font-semibold text-spruce-900">
                    {field.label}
                    {field.required && (
                      <span className="text-rose-600 ml-1">*</span>
                    )}
                  </label>

                  {field.type === 'LONG_TEXT' ? (
                    <textarea
                      required={field.required}
                      rows={4}
                      placeholder={field.placeholder || ''}
                      value={val}
                      onChange={(e) => setVal(e.target.value)}
                      className={inputClass}
                    />
                  ) : field.type === 'DROPDOWN' ? (
                    <select
                      required={field.required}
                      value={val}
                      onChange={(e) => setVal(e.target.value)}
                      className={inputClass}
                    >
                      <option value="">
                        {field.placeholder || 'Select an option'}
                      </option>
                      {(field.options || []).map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  ) : (
                    <input
                      type={
                        field.type === 'EMAIL'
                          ? 'email'
                          : field.type === 'PHONE'
                            ? 'tel'
                            : field.type === 'NUMBER'
                              ? 'number'
                              : field.type === 'DATE'
                                ? 'date'
                                : 'text'
                      }
                      required={field.required}
                      placeholder={field.placeholder || ''}
                      value={val}
                      onChange={(e) => setVal(e.target.value)}
                      className={inputClass}
                    />
                  )}
                </div>
              );
            })}

            <button
              type="submit"
              disabled={submitting}
              style={{
                backgroundColor: form.brandColor || '#032125',
                color: form.brandForegroundColor || '#ffffff',
              }}
              className="w-full h-10 mt-2 rounded-md text-sm font-semibold transition-opacity hover:opacity-90 disabled:opacity-60 cursor-pointer"
            >
              {submitting ? 'Submitting...' : 'Submit'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
