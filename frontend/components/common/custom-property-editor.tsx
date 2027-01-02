"use client";

import { FormEvent, useEffect, useState } from "react";

import { api } from "@/config/http-api/http-api";

interface Property {
  id: number;
  key: string;
  label: string;
  fieldType: string;
  required: boolean;
  options: string[];
}
interface PropertiesResponse {
  properties: Property[];
  values: Record<string, unknown>;
}

export function CustomPropertyEditor({
  objectType,
  recordId,
  onDraft,
}: {
  objectType: "contact" | "company" | "deal" | "lead";
  recordId?: number;
  onDraft?: (values: Record<string, unknown>) => void;
}) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => { onDraft?.(values); }, [values, onDraft]);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    void api
      .get<PropertiesResponse>(
        recordId ? "custom-properties/records/" + objectType + "/" + recordId : "custom-properties?objectType=" + objectType,
        { signal: controller.signal },
      )
      .then(({ data }) => {
        setProperties(data.properties.filter(property => property?.key && property.fieldType));
        setValues(data.values ?? {});
      })
      .catch(() => { if (!controller.signal.aborted) setError("Custom properties could not be loaded."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [objectType, recordId]);

  async function save(event: FormEvent<HTMLElement>) {
    event.preventDefault();
    if (!recordId) return;
    setSaving(true);
    setError("");
    setMessage("");
    try {
      const { data } = await api.patch<PropertiesResponse>(
        `custom-properties/records/${objectType}/${recordId}`,
        { values },
      );
      setValues(data.values);
      setMessage("Custom properties saved.");
    } catch {
      setError(
        "Could not save custom properties. Check required fields and values.",
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="bg-pure-white border border-charcoal-100 rounded-[3px] p-4 text-xs text-spruce-mist shadow-xs animate-pulse">
        Loading custom properties…
      </div>
    );
  }
  if (properties.length === 0 && !error) {
    return null;
  }

  const Wrapper = onDraft ? "section" : "form";
  return (
    <Wrapper onSubmit={onDraft ? undefined : save} className="bg-pure-white border border-charcoal-100 rounded-[3px] p-4 shadow-xs">
      <h2 className="text-xs font-semibold text-spruce-900 uppercase tracking-wider mb-3">
        Custom Properties
      </h2>
      {error && (
        <p className="mb-3 text-xs text-red-700 bg-red-50 border border-red-200 px-2.5 py-1.5 rounded-[2px]" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="mb-3 text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 rounded-[2px]" role="status">
          {message}
        </p>
      )}
      <div className="grid gap-3 sm:grid-cols-2">
        {properties.map((property) => {
          const value = values[property.key];
          const common = {
            id: `property-${property.id}`,
            required: property.required,
            className:
              "w-full rounded-[2px] border border-charcoal-100 bg-pure-white px-2.5 py-1.5 text-xs text-spruce-900 focus:outline-none focus:border-spruce-600 transition",
          };
          return (
            <label
              key={property.id}
              htmlFor={common.id}
              className="grid gap-1 text-[11px] font-medium text-spruce-800"
            >
              <span>
                {property.label}
                {property.required ? <span className="text-red-500 font-bold ml-0.5">*</span> : ""}
              </span>
              {property.fieldType === "boolean" ? (
                <div className="pt-1">
                  <input
                    {...common}
                    type="checkbox"
                    className="h-4 w-4 rounded-[2px] border-charcoal-100 text-spruce-900 focus:ring-0 cursor-pointer"
                    checked={Boolean(value)}
                    onChange={(event) =>
                      setValues((previous) => ({
                        ...previous,
                        [property.key]: event.target.checked,
                      }))
                    }
                  />
                </div>
              ) : property.fieldType === "select" ||
                property.fieldType === "multi_select" ? (
                <select
                  {...common}
                  value={
                    property.fieldType === "multi_select" &&
                    Array.isArray(value)
                      ? value.map(String)
                      : String(value ?? "")
                  }
                  multiple={property.fieldType === "multi_select"}
                  onChange={(event) =>
                    setValues((previous) => ({
                      ...previous,
                      [property.key]:
                        property.fieldType === "multi_select"
                          ? Array.from(
                              event.target.selectedOptions,
                              (option) => option.value,
                            )
                          : event.target.value,
                    }))
                  }
                >
                  {property.fieldType === "select" && (
                    <option value="">Choose…</option>
                  )}
                  {(property.options ?? []).map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  {...common}
                  type={
                    property.fieldType === "number" ||
                    property.fieldType === "currency"
                      ? "number"
                      : property.fieldType === "date"
                        ? "date"
                        : property.fieldType === "url"
                          ? "url"
                          : "text"
                  }
                  step={
                    property.fieldType === "number" ||
                    property.fieldType === "currency"
                      ? "any"
                      : undefined
                  }
                  value={
                    value === null || value === undefined ? "" : String(value)
                  }
                  onChange={(event) =>
                    setValues((previous) => ({
                      ...previous,
                      [property.key]:
                        property.fieldType === "number" ||
                        property.fieldType === "currency"
                          ? event.target.value === ""
                            ? ""
                            : Number(event.target.value)
                          : event.target.value,
                    }))
                  }
                />
              )}
            </label>
          );
        })}
      </div>
      {!onDraft && properties.length > 0 && (
        <button
          type="submit"
          disabled={saving}
          className="mt-4 inline-flex items-center justify-center rounded-[2px] bg-spruce-900 px-3.5 py-1.5 text-xs font-semibold text-pure-white hover:bg-spruce-800 disabled:opacity-50 transition cursor-pointer shadow-xs"
        >
          {saving ? "Saving…" : "Save Custom Properties"}
        </button>
      )}
    </Wrapper>
  );
}
