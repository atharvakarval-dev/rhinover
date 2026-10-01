"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";

import { api } from "@/config/http-api/http-api";

type FieldType =
  | "text"
  | "number"
  | "currency"
  | "date"
  | "select"
  | "multi_select"
  | "boolean"
  | "url"
  | "user";
type ObjectType = "contact" | "company" | "deal";
interface Group {
  id: number;
  name: string;
  position: number;
}
interface Property {
  id: number;
  key: string;
  label: string;
  objectType: ObjectType;
  fieldType: FieldType;
  groupId: number | null;
  options: string[];
  required: boolean;
  unique: boolean;
}
interface PropertyResponse {
  groups: Group[];
  properties: Property[];
}

const OBJECTS: { value: ObjectType; label: string }[] = [
  { value: "contact", label: "Contacts" },
  { value: "company", label: "Companies" },
  { value: "deal", label: "Deals" },
];
const TYPES: FieldType[] = [
  "text",
  "number",
  "currency",
  "date",
  "select",
  "multi_select",
  "boolean",
  "url",
  "user",
];

export default function CustomPropertiesPage() {
  const [data, setData] = useState<PropertyResponse>({
    groups: [],
    properties: [],
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [groupName, setGroupName] = useState("");
  const [objectType, setObjectType] = useState<ObjectType>("contact");
  const [fieldType, setFieldType] = useState<FieldType>("text");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api.get<PropertyResponse>("custom-properties");
      setData(response.data);
    } catch {
      setError("Could not load custom properties. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void api
      .get<PropertyResponse>("custom-properties")
      .then((response) => setData(response.data))
      .catch(() => setError("Could not load custom properties. Try again."))
      .finally(() => setLoading(false));
  }, []);

  async function createGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError("");
    try {
      await api.post("custom-properties/groups", { name: groupName.trim() });
      setGroupName("");
      await load();
    } catch {
      setError("Could not create the group. Check that its name is unique.");
    } finally {
      setSaving(false);
    }
  }

  async function createProperty(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const options = String(form.get("options") ?? "")
      .split(",")
      .map((value) => value.trim())
      .filter(Boolean);
    setSaving(true);
    setError("");
    try {
      await api.post("custom-properties", {
        objectType,
        key: String(form.get("key") ?? ""),
        label: String(form.get("label") ?? ""),
        fieldType,
        groupId: form.get("groupId") ? Number(form.get("groupId")) : undefined,
        options: ["select", "multi_select"].includes(fieldType)
          ? options
          : undefined,
        required: form.get("required") === "on",
        unique: form.get("unique") === "on",
        validation: {
          ...(form.get("min") ? { min: Number(form.get("min")) } : {}),
          ...(form.get("max") ? { max: Number(form.get("max")) } : {}),
        },
      });
      formElement.reset();
      await load();
    } catch {
      setError(
        "Could not create the property. Check its key, options, and validation values.",
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-8 p-6">
      <header>
        <h1 className="text-2xl font-semibold">Custom properties</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Add tenant specific fields to contacts, companies, and deals.
        </p>
      </header>

      {error && (
        <p
          role="alert"
          className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-800"
        >
          {error}
        </p>
      )}

      <section className="grid gap-6 rounded-lg border p-5 md:grid-cols-2">
        <form onSubmit={createGroup} className="flex flex-col gap-3">
          <h2 className="text-lg font-medium">Property groups</h2>
          <label className="text-sm" htmlFor="groupName">
            Group name
          </label>
          <input
            id="groupName"
            required
            maxLength={120}
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            className="rounded-md border px-3 py-2"
          />
          <button
            disabled={saving}
            className="w-fit rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            Add group
          </button>
          <ul
            aria-label="Property groups"
            className="flex flex-wrap gap-2 text-sm"
          >
            {data.groups.map((group) => (
              <li key={group.id} className="rounded-full bg-muted px-3 py-1">
                {group.name}
              </li>
            ))}
          </ul>
        </form>

        <form onSubmit={createProperty} className="grid gap-3">
          <h2 className="text-lg font-medium">Add a property</h2>
          <label className="grid gap-1 text-sm">
            Object
            <select
              value={objectType}
              onChange={(event) =>
                setObjectType(event.target.value as ObjectType)
              }
              className="rounded-md border px-3 py-2"
            >
              {OBJECTS.map((item) => (
                <option key={item.value} value={item.value}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm">
            Label
            <input
              name="label"
              required
              maxLength={120}
              className="rounded-md border px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            API key
            <input
              name="key"
              required
              maxLength={80}
              pattern="[A-Za-z][A-Za-z0-9_]*"
              title="Start with a letter; use letters, numbers, and underscores."
              className="rounded-md border px-3 py-2"
            />
          </label>
          <label className="grid gap-1 text-sm">
            Field type
            <select
              value={fieldType}
              onChange={(event) =>
                setFieldType(event.target.value as FieldType)
              }
              className="rounded-md border px-3 py-2"
            >
              {TYPES.map((type) => (
                <option key={type} value={type}>
                  {type.replace("_", " ")}
                </option>
              ))}
            </select>
          </label>
          {data.groups.length > 0 && (
            <label className="grid gap-1 text-sm">
              Group
              <select
                name="groupId"
                defaultValue=""
                className="rounded-md border px-3 py-2"
              >
                <option value="">No group</option>
                {data.groups.map((group) => (
                  <option key={group.id} value={group.id}>
                    {group.name}
                  </option>
                ))}
              </select>
            </label>
          )}
          {["select", "multi_select"].includes(fieldType) && (
            <label className="grid gap-1 text-sm">
              Options, comma separated
              <input
                name="options"
                required
                className="rounded-md border px-3 py-2"
              />
            </label>
          )}
          {["number", "currency"].includes(fieldType) && (
            <div className="grid grid-cols-2 gap-3">
              <label className="grid gap-1 text-sm">
                Minimum
                <input
                  name="min"
                  type="number"
                  step="any"
                  className="rounded-md border px-3 py-2"
                />
              </label>
              <label className="grid gap-1 text-sm">
                Maximum
                <input
                  name="max"
                  type="number"
                  step="any"
                  className="rounded-md border px-3 py-2"
                />
              </label>
            </div>
          )}
          <div className="flex gap-5 text-sm">
            <label className="flex items-center gap-2">
              <input name="required" type="checkbox" />
              Required
            </label>
            <label className="flex items-center gap-2">
              <input name="unique" type="checkbox" />
              Unique per object
            </label>
          </div>
          <button
            disabled={saving}
            className="w-fit rounded-md bg-primary px-4 py-2 text-primary-foreground disabled:opacity-50"
          >
            Create property
          </button>
        </form>
      </section>

      <section className="rounded-lg border">
        <h2 className="border-b px-5 py-3 text-lg font-medium">
          Available properties
        </h2>
        {loading ? (
          <p role="status" className="p-5">
            Loading properties…
          </p>
        ) : data.properties.length === 0 ? (
          <p className="p-5 text-sm text-muted-foreground">
            No custom properties yet.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b bg-muted/40">
                  <th className="px-5 py-3">Label</th>
                  <th className="px-5 py-3">Object</th>
                  <th className="px-5 py-3">Type</th>
                  <th className="px-5 py-3">Rules</th>
                </tr>
              </thead>
              <tbody>
                {data.properties.map((property) => (
                  <tr key={property.id} className="border-b last:border-0">
                    <td className="px-5 py-3">
                      {property.label}
                      <span className="ml-2 text-xs text-muted-foreground">
                        {property.key}
                      </span>
                    </td>
                    <td className="px-5 py-3">{property.objectType}</td>
                    <td className="px-5 py-3">
                      {property.fieldType.replace("_", " ")}
                    </td>
                    <td className="px-5 py-3">
                      {[
                        property.required && "required",
                        property.unique && "unique",
                      ]
                        .filter(Boolean)
                        .join(", ") || "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </main>
  );
}
