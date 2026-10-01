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
}: {
  objectType: "contact" | "company" | "deal";
  recordId: number;
}) {
  const [properties, setProperties] = useState<Property[]>([]);
  const [values, setValues] = useState<Record<string, unknown>>({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    void api
      .get<PropertiesResponse>(
        `custom-properties/records/${objectType}/${recordId}`,
      )
      .then(({ data }) => {
        setProperties(data.properties);
        setValues(data.values);
      })
      .catch(() => setError("Custom properties could not be loaded."))
      .finally(() => setLoading(false));
  }, [objectType, recordId]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
      <section className="mt-4 rounded-lg border p-5" role="status">
        Loading custom properties…
      </section>
    );
  }
  if (properties.length === 0 && !error) {
    return null;
  }

  return (
    <form onSubmit={save} className="mt-4 rounded-lg border p-5">
      <h2 className="mb-4 text-lg font-medium">Custom properties</h2>
      {error && (
        <p className="mb-3 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
      {message && (
        <p className="mb-3 text-sm text-green-700" role="status">
          {message}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        {properties.map((property) => {
          const value = values[property.key];
          const common = {
            id: `property-${property.id}`,
            required: property.required,
            className: "w-full rounded-md border px-3 py-2 text-sm",
          };
          return (
            <label
              key={property.id}
              htmlFor={common.id}
              className="grid gap-1 text-sm"
            >
              {property.label}
              {property.required ? " *" : ""}
              {property.fieldType === "boolean" ? (
                <input
                  {...common}
                  type="checkbox"
                  className="h-4 w-4 justify-self-start"
                  checked={Boolean(value)}
                  onChange={(event) =>
                    setValues((previous) => ({
                      ...previous,
                      [property.key]: event.target.checked,
                    }))
                  }
                />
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
                  {property.options.map((option) => (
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
      {properties.length > 0 && (
        <button
          disabled={saving}
          className="mt-4 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-50"
        >
          {saving ? "Saving…" : "Save custom properties"}
        </button>
      )}
    </form>
  );
}
