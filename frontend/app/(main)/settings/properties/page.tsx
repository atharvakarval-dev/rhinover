"use client";

import { FormEvent, useCallback, useEffect, useState } from "react";
import {
  Braces,
  Check,
  CircleHelp,
  Layers3,
  Plus,
  SlidersHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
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
type ObjectType = "contact" | "company" | "deal" | "lead";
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
  { value: "lead", label: "Leads" },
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
const selectClassName =
  "flex h-9 w-full rounded-[2px] border border-charcoal-100 bg-pure-white px-3 py-1 text-sm outline-none transition focus-visible:shadow-[0_0_0_4px_#abffae] focus-visible:border-verdant-400";

function labelForObject(type: ObjectType) {
  return OBJECTS.find((item) => item.value === type)?.label ?? type;
}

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
      const { groups, properties } = response.data;
      if (!Array.isArray(groups) || !Array.isArray(properties) ||
          groups.some(group => !group?.name) ||
          properties.some(property => !property?.key || !property.fieldType || !property.objectType)) {
        throw new Error("Incomplete property response");
      }
      setData({ groups, properties });
    } catch {
      setError("Could not load custom properties. Try again.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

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
      setFieldType("text");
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
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6">
      {/* Customer.io Architectural Header */}
      <div className="pb-3 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
          <Braces className="w-3.5 h-3.5 text-spruce-700" />
          Schema Extensibility & Data Modeling
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
          Custom Properties & Field Architecture
        </h1>
        <p className="text-sm text-spruce-600 mt-1.5 max-w-2xl font-normal leading-relaxed">
          Define domain-specific attributes for contacts, companies, and deals to capture key qualification criteria across your pipeline.
        </p>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-[2px] border border-zest-300 bg-zest-blush px-4 py-3 text-sm text-zest-800"
        >
          {error}
        </p>
      )}

      <div className="grid items-start gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <Card className="gap-0 p-0 rounded-[2px] border-charcoal-100 bg-pure-white shadow-none">
          <CardHeader className="border-b border-charcoal-100 p-5">
            <div className="flex size-10 items-center justify-center rounded-[2px] bg-spruce-mist text-spruce-800 border border-spruce-200">
              <Layers3 className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="mt-3 text-base font-normal text-spruce-950 font-display">Property groups</CardTitle>
            <CardDescription className="text-xs text-spruce-700 font-light">
              Organize related fields into sections on your records.
            </CardDescription>
          </CardHeader>
          <form onSubmit={createGroup} className="space-y-3 p-5">
            <label className="grid gap-1.5 text-sm font-medium" htmlFor="groupName">
              Group name
              <Input
                id="groupName"
                required
                maxLength={120}
                value={groupName}
                onChange={(event) => setGroupName(event.target.value)}
                placeholder="e.g. Customer details"
              />
            </label>
            <Button 
              type="submit" 
              disabled={saving} 
              className="rounded-full gap-2 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
            >
              <Plus className="size-4" aria-hidden="true" />
              Add group
            </Button>
            {data.groups.length > 0 ? (
              <div className="border-t pt-4">
                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
                  Existing groups
                </p>
                <ul aria-label="Property groups" className="flex flex-wrap gap-2">
                  {data.groups.map((group) => (
                    <li
                      key={group.id}
                      className="rounded-full border bg-muted/40 px-3 py-1 text-sm"
                    >
                      {group.name}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="flex items-start gap-2 border-t pt-4 text-xs text-muted-foreground">
                <CircleHelp className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Groups are optional. You can create them before or after adding
                properties.
              </p>
            )}
          </form>
        </Card>

        <Card className="gap-0 p-0">
          <CardHeader className="border-b p-5">
            <div className="flex size-10 items-center justify-center rounded-md bg-primary/10 text-primary">
              <Braces className="size-5" aria-hidden="true" />
            </div>
            <CardTitle className="mt-3 text-base">Add a property</CardTitle>
            <CardDescription>
              Define a field and choose how it should be validated.
            </CardDescription>
          </CardHeader>
          <form onSubmit={createProperty} className="grid gap-4 p-5 sm:grid-cols-2">
            <label className="grid gap-1.5 text-sm font-medium">
              Applies to
              <select
                value={objectType}
                onChange={(event) => setObjectType(event.target.value as ObjectType)}
                className={selectClassName}
              >
                {OBJECTS.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Field type
              <select
                value={fieldType}
                onChange={(event) => setFieldType(event.target.value as FieldType)}
                className={selectClassName}
              >
                {TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type.replace("_", " ")}
                  </option>
                ))}
              </select>
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              Display label
              <Input name="label" required maxLength={120} placeholder="e.g. Renewal date" />
            </label>
            <label className="grid gap-1.5 text-sm font-medium">
              API key
              <Input
                name="key"
                required
                maxLength={80}
                pattern="[A-Za-z][A-Za-z0-9_]*"
                title="Start with a letter; use letters, numbers, and underscores."
                placeholder="renewal_date"
              />
            </label>
            {data.groups.length > 0 && (
              <label className="grid gap-1.5 text-sm font-medium">
                Group
                <select name="groupId" defaultValue="" className={selectClassName}>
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
              <label className="grid gap-1.5 text-sm font-medium sm:col-span-2">
                Options
                <Input name="options" required placeholder="Standard, Premium, Enterprise" />
                <span className="font-normal text-xs text-muted-foreground">
                  Separate each option with a comma.
                </span>
              </label>
            )}
            {["number", "currency"].includes(fieldType) && (
              <div className="grid grid-cols-2 gap-3 sm:col-span-2">
                <label className="grid gap-1.5 text-sm font-medium">
                  Minimum value
                  <Input name="min" type="number" step="any" placeholder="No minimum" />
                </label>
                <label className="grid gap-1.5 text-sm font-medium">
                  Maximum value
                  <Input name="max" type="number" step="any" placeholder="No maximum" />
                </label>
              </div>
            )}
            <div className="flex flex-wrap gap-x-5 gap-y-3 sm:col-span-2">
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  name="required"
                  type="checkbox"
                  className="size-4 rounded border-input accent-primary"
                />
                Required field
              </label>
              <label className="flex cursor-pointer items-center gap-2 text-sm">
                <input
                  name="unique"
                  type="checkbox"
                  className="size-4 rounded border-input accent-primary"
                />
                Unique per record type
              </label>
            </div>
            <div className="border-t pt-4 sm:col-span-2">
              <Button type="submit" disabled={saving} className="gap-2">
                <Plus className="size-4" aria-hidden="true" />
                Create property
              </Button>
            </div>
          </form>
        </Card>
      </div>

      <Card className="gap-0 overflow-hidden p-0">
        <CardHeader className="border-b p-5">
          <CardTitle className="text-base">Available properties</CardTitle>
          <CardDescription>
            Custom fields configured for your CRM records.
          </CardDescription>
        </CardHeader>
        {loading ? (
          <p role="status" className="p-6 text-sm text-muted-foreground">
            Loading properties…
          </p>
        ) : data.properties.length === 0 ? (
          <div className="flex flex-col items-center px-6 py-12 text-center">
            <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-muted text-muted-foreground">
              <Braces className="size-5" aria-hidden="true" />
            </div>
            <p className="font-medium">No custom properties yet</p>
            <p className="mt-1 max-w-sm text-sm text-muted-foreground">
              Create a property above to capture information unique to your team.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-muted/40 text-xs uppercase tracking-wide text-muted-foreground">
                <tr className="border-b">
                  <th scope="col" className="px-5 py-3 font-medium">Property</th>
                  <th scope="col" className="px-5 py-3 font-medium">Object</th>
                  <th scope="col" className="px-5 py-3 font-medium">Type</th>
                  <th scope="col" className="px-5 py-3 font-medium">Rules</th>
                </tr>
              </thead>
              <tbody>
                {data.properties.map((property) => {
                  const rules = [
                    property.required && "Required",
                    property.unique && "Unique",
                  ].filter((rule): rule is string => Boolean(rule));
                  return (
                    <tr key={property.id} className="border-b last:border-0 hover:bg-muted/20">
                      <td className="px-5 py-3.5">
                        <div className="font-medium">{property.label}</div>
                        <code className="text-xs text-muted-foreground">{property.key}</code>
                      </td>
                      <td className="px-5 py-3.5">{labelForObject(property.objectType)}</td>
                      <td className="px-5 py-3.5 capitalize">
                        {property.fieldType?.replace("_", " ")}
                      </td>
                      <td className="px-5 py-3.5">
                        {rules.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {rules.map((rule) => (
                              <span
                                key={rule}
                                className="inline-flex items-center gap-1 rounded-full border bg-muted/30 px-2 py-0.5 text-xs"
                              >
                                <Check className="size-3 text-primary" aria-hidden="true" />
                                {rule}
                              </span>
                            ))}
                          </div>
                        ) : (
                          <span className="text-muted-foreground">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}
