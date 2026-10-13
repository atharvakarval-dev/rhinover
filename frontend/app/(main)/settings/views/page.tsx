"use client";

import { useState } from "react";
import { ListFilter } from "lucide-react";

import { useQuery, useQueryClient } from "@tanstack/react-query";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  createSavedView,
  fetchSavedViewRecords,
  fetchSavedViews,
  runBulkRecordAction,
  BulkRecordAction,
  FilterGroup,
  FilterRule,
  SavedView,
  updateSavedView,
} from "@/services/search/search-service";

const fieldsByObject = {
  contact: ["name", "email", "ownerId", "createdAt"],
  company: ["name", "domain", "industry", "ownerId", "createdAt"],
  deal: ["name", "amount", "ownerId", "createdAt"],
  lead: ["leadName", "email", "phone", "companyName", "status", "leadTemperature", "score", "ownerId", "createdAt"],
  callLog: ["callerName", "receiverName", "fromNumber", "toNumber", "type", "status", "duration", "createdAt"],
} as const;
const bulkFieldsByObject = {
  contact: [
    "contactStatus",
    "jobTitle",
    "department",
    "city",
    "state",
    "country",
  ],
  company: ["industry", "accountTier", "accountStatus", "targetSegment"],
  deal: ["priority", "type", "nextStep"],
  lead: ["status", "leadTemperature", "industry", "territory", "source"],
  callLog: ["status", "type"],
} as const;
const operators = [
  "contains",
  "not_contains",
  "equals",
  "not_equals",
  "greater_than",
  "less_than",
  "is_empty",
  "is_not_empty",
];
const createGroup = (): FilterGroup => ({
  id: crypto.randomUUID(),
  operator: "AND",
  rules: [],
});
const defaultColumns = {
  contact: ["firstName", "lastName", "email"],
  company: ["name", "domain", "industry"],
  deal: ["name", "amount", "currency"],
  lead: ["leadName", "companyName", "email", "status"],
  callLog: ["callerName", "receiverName", "type", "status"],
};

export default function SavedViewsPage() {
  const queryClient = useQueryClient();
  const { data: views = [] } = useQuery({
    queryKey: ["saved-views"],
    queryFn: () => fetchSavedViews(),
  });
  const [active, setActive] = useState<SavedView | null>(null);
  const [name, setName] = useState("");
  const [objectType, setObjectType] =
    useState<SavedView["objectType"]>("contact");
  const [visibility, setVisibility] =
    useState<SavedView["visibility"]>("private");
  const [isDefault, setIsDefault] = useState(false);
  const [filters, setFilters] = useState<FilterGroup>(createGroup);
  const [columns, setColumns] = useState<string[]>([...defaultColumns.contact]);
  const [skip, setSkip] = useState(0);
  const [error, setError] = useState("");
  const [exportIds, setExportIds] = useState<number[]>([]);
  const [bulkAction, setBulkAction] = useState<BulkRecordAction>("assign");
  const [bulkField, setBulkField] = useState("contactStatus");
  const [bulkValue, setBulkValue] = useState("");

  const { data: records = null } = useQuery({
    queryKey: ["saved-view-records", active?.id, skip],
    queryFn: () => fetchSavedViewRecords(active!.id, 25, skip),
    enabled: Boolean(active?.id),
  });

  const loadRecords = (view: SavedView, pageOffset = skip) => {
    setActive(view);
    setExportIds([]);
    setSkip(pageOffset);
  };

  const chooseView = (view: SavedView) => {
    setActive(view);
    setName(view.name);
    setObjectType(view.objectType);
    setVisibility(view.visibility);
    setIsDefault(view.isDefault);
    setFilters(view.filters ?? createGroup());
    setColumns(
      view.columns?.length
        ? view.columns
        : [...defaultColumns[view.objectType]],
    );
    setSkip(0);
    setError("");
    loadRecords(view, 0);
  };

  const save = async () => {
    setError("");
    const payload = {
      name: name.trim(),
      objectType,
      visibility,
      isDefault,
      filters,
      columns,
      sort: [{ field: columns[0] ?? "id", direction: "DESC" as const }],
    };
    if (!payload.name) {
      setError("Enter a view name.");
      return;
    }
    try {
      const view = active
        ? await updateSavedView(active.id, payload)
        : await createSavedView(payload);
      setActive(view);
      setSkip(0);
      await queryClient.invalidateQueries({ queryKey: ["saved-views"] });
      await queryClient.invalidateQueries({
        queryKey: ["saved-view-records", view.id],
      });
    } catch {
      setError("Could not save this view.");
    }
  };

  const exportCsv = () => {
    if (!records) {
      return;
    }
    const selected = records.records.filter((record) =>
      exportIds.includes(Number(record.id)),
    );
    const rows = selected.length ? selected : records.records;
    const csv = [
      columns.join(","),
      ...rows.map((row) =>
        columns
          .map((column) => JSON.stringify(String(row[column] ?? "")))
          .join(","),
      ),
    ].join("\n");
    const anchor = document.createElement("a");
    anchor.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    anchor.download = `${name || "view"}.csv`;
    anchor.click();
    URL.revokeObjectURL(anchor.href);
  };

  const toggleColumn = (column: string) =>
    setColumns((current) =>
      current.includes(column)
        ? current.filter((item) => item !== column)
        : [...current, column],
    );
  const moveColumn = (from: number, to: number) =>
    setColumns((current) => {
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });

  const applyBulkAction = async () => {
    if (!active || exportIds.length === 0) {
      setError("Select at least one record first.");
      return;
    }
    if (
      bulkAction === "delete" &&
      !window.confirm(`Archive ${exportIds.length} selected records?`)
    ) {
      return;
    }
    const payload =
      bulkAction === "assign"
        ? { ids: exportIds, action: bulkAction, ownerId: Number(bulkValue) }
        : bulkAction === "update"
          ? {
              ids: exportIds,
              action: bulkAction,
              field: bulkField,
              value: bulkValue,
            }
          : bulkAction === "tag"
            ? {
                ids: exportIds,
                action: bulkAction,
                tag: bulkValue,
                tagOperation: "add" as const,
              }
            : { ids: exportIds, action: bulkAction };
    try {
      await runBulkRecordAction(objectType, payload);
      setExportIds([]);
      setBulkValue("");
      setError("");
      await queryClient.invalidateQueries({
        queryKey: ["saved-view-records", active.id],
      });
    } catch {
      setError("The bulk action could not be applied to the selected records.");
    }
  };

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      {/* Customer.io Architectural Header */}
      <div className="pb-3 border-b border-charcoal-100">
        <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[3px] text-[11px] font-semibold tracking-wider uppercase bg-spruce-900/5 text-spruce-700 border border-spruce-700/20 mb-2.5">
          <ListFilter className="w-3.5 h-3.5 text-spruce-700" />
          Segment & Filter Architecture
        </div>
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-spruce-900">
          Saved Views & Smart Segments
        </h1>
        <p className="text-sm text-spruce-600 mt-1.5 max-w-2xl font-normal leading-relaxed">
          Build shared organizational views or private query presets with compound boolean filters, custom columns, and batch pipeline actions.
        </p>
      </div>

      <div className="grid gap-4 lg:grid-cols-[240px_1fr]">
        <div className="bg-pure-white p-4 rounded-[2px] border border-charcoal-100 space-y-2">
          <Button
            className="w-full rounded-full bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
            onClick={() => {
              setActive(null);
              setName("");
              setObjectType("contact");
              setVisibility("private");
              setIsDefault(false);
              setFilters(createGroup());
              setColumns([...defaultColumns.contact]);
              setSkip(0);
            }}
          >
            New View
          </Button>
          <div className="pt-2 space-y-1">
            {views.map((view) => (
              <Button
                key={view.id}
                variant={active?.id === view.id ? "default" : "ghost"}
                className={`w-full justify-start rounded-full text-xs font-[475] ${
                  active?.id === view.id
                    ? "bg-spruce-900 text-pure-white hover:bg-spruce-950"
                    : "text-spruce-800 hover:bg-spruce-100"
                }`}
                onClick={() => chooseView(view)}
              >
                {view.name}
                {view.isDefault ? " · Default" : ""}
              </Button>
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <Card className="space-y-4 p-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-sm">
                View name
                <Input
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="My active deals"
                />
              </label>
              <label className="space-y-1 text-sm">
                Object
                <Select
                  value={objectType}
                  onValueChange={(value) => {
                    const next = value as SavedView["objectType"];
                    setObjectType(next);
                    setColumns([...defaultColumns[next]]);
                    setFilters(createGroup());
                    setBulkField(bulkFieldsByObject[next][0]);
                  }}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="contact">Contacts</SelectItem>
                    <SelectItem value="company">Companies</SelectItem>
                    <SelectItem value="deal">Deals</SelectItem>
                    <SelectItem value="lead">Leads</SelectItem>
                    <SelectItem value="callLog">Call Logs</SelectItem>
                  </SelectContent>
                </Select>
              </label>
              <label className="space-y-1 text-sm">
                Sharing
                <Select
                  value={visibility}
                  onValueChange={(value) =>
                    setVisibility(value as SavedView["visibility"])
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="shared">
                      Shared with organization
                    </SelectItem>
                  </SelectContent>
                </Select>
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isDefault}
                  onChange={(event) => setIsDefault(event.target.checked)}
                />
                Default for me
              </label>
            </div>
            <div>
              <h2 className="mb-2 font-medium">Filters</h2>
              <FilterGroupEditor
                group={filters}
                fields={[...fieldsByObject[objectType]]}
                onChange={setFilters}
              />
            </div>
            <div>
              <h2 className="mb-2 font-medium">Columns (drag to reorder)</h2>
              <div className="flex flex-wrap gap-2">
                {[
                  ...new Set([
                    ...defaultColumns[objectType],
                    "ownerId",
                    "createdAt",
                    "updatedAt",
                    "tags",
                  ]),
                ].map((column) => (
                  <label
                    key={column}
                    className="flex items-center gap-1 text-sm"
                  >
                    <input
                      type="checkbox"
                      checked={columns.includes(column)}
                      onChange={() => toggleColumn(column)}
                    />
                    {column}
                  </label>
                ))}
              </div>
              <div className="mt-2 flex flex-wrap gap-2">
                {columns.map((column, index) => (
                  <button
                    key={column}
                    draggable
                    onDragStart={(event) =>
                      event.dataTransfer.setData("text/plain", String(index))
                    }
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={(event) =>
                      moveColumn(
                        Number(event.dataTransfer.getData("text/plain")),
                        index,
                      )
                    }
                    className="rounded border px-2 py-1 text-xs"
                  >
                    {column}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2 pt-2">
              <Button 
                onClick={() => void save()}
                className="rounded-full px-6 bg-verdant-300 hover:bg-verdant-400 text-spruce-950 font-medium shadow-none hover:shadow-[0_0_0_3px_#abffae]"
              >
                Save View
              </Button>
              {active && (
                <Button
                  variant="outline"
                  className="rounded-full px-5 text-xs font-[475]"
                  onClick={() => void loadRecords(active, 0)}
                >
                  Refresh Results
                </Button>
              )}
            </div>
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
          </Card>
          {records && (
            <Card className="space-y-3 p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-medium">{records.total} records</h2>
                <Button variant="outline" onClick={exportCsv}>
                  Export selected / page
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-2 rounded border p-3">
                <span className="text-sm">
                  Bulk action ({exportIds.length} selected)
                </span>
                <Select
                  value={bulkAction}
                  onValueChange={(value) =>
                    setBulkAction(value as BulkRecordAction)
                  }
                >
                  <SelectTrigger className="w-40">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="assign">Assign owner</SelectItem>
                    <SelectItem value="update">Update property</SelectItem>
                    <SelectItem value="tag">Add tag</SelectItem>
                    <SelectItem value="delete">Archive records</SelectItem>
                  </SelectContent>
                </Select>
                {bulkAction === "update" && (
                  <Select value={bulkField} onValueChange={setBulkField}>
                    <SelectTrigger className="w-40">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {bulkFieldsByObject[objectType].map((field) => (
                        <SelectItem key={field} value={field}>
                          {field}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
                {bulkAction !== "delete" && (
                  <Input
                    className="w-48"
                    value={bulkValue}
                    onChange={(event) => setBulkValue(event.target.value)}
                    placeholder={
                      bulkAction === "assign"
                        ? "Organization user ID"
                        : bulkAction === "tag"
                          ? "Tag"
                          : "New value"
                    }
                  />
                )}
                <Button
                  variant="outline"
                  disabled={exportIds.length === 0}
                  onClick={() => void applyBulkAction()}
                >
                  Apply
                </Button>
                <span className="text-xs text-muted-foreground">
                  Sequence enrollment will be added with the sequence module.
                </span>
              </div>
              <div className="overflow-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr>
                      <th className="p-2">
                        <input
                          aria-label="Select page"
                          type="checkbox"
                          checked={
                            records.records.length > 0 &&
                            exportIds.length === records.records.length
                          }
                          onChange={(event) =>
                            setExportIds(
                              event.target.checked
                                ? records.records.map((record) =>
                                    Number(record.id),
                                  )
                                : [],
                            )
                          }
                        />
                      </th>
                      {columns.map((column) => (
                        <th className="p-2" key={column}>
                          {column}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {records.records.map((record, index) => (
                      <tr className="border-t" key={String(record.id ?? index)}>
                        <td className="p-2">
                          <input
                            aria-label={`Select record ${String(record.id ?? index)}`}
                            type="checkbox"
                            checked={exportIds.includes(Number(record.id))}
                            onChange={(event) =>
                              setExportIds((current) =>
                                event.target.checked
                                  ? [...current, Number(record.id)]
                                  : current.filter(
                                      (id) => id !== Number(record.id),
                                    ),
                              )
                            }
                          />
                        </td>
                        {columns.map((column) => (
                          <td className="p-2" key={column}>
                            {String(record[column] ?? "")}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end gap-2">
                <Button
                  variant="outline"
                  disabled={skip === 0}
                  onClick={() =>
                    void loadRecords(active!, Math.max(0, skip - 25))
                  }
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  disabled={skip + 25 >= records.total}
                  onClick={() => void loadRecords(active!, skip + 25)}
                >
                  Next
                </Button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterGroupEditor({
  group,
  fields,
  onChange,
  nested = false,
}: {
  group: FilterGroup;
  fields: string[];
  onChange: (group: FilterGroup) => void;
  nested?: boolean;
}) {
  const updateRule = (index: number, rule: FilterRule | FilterGroup) =>
    onChange({
      ...group,
      rules: group.rules.map((item, itemIndex) =>
        itemIndex === index ? rule : item,
      ),
    });
  const removeRule = (index: number) =>
    onChange({
      ...group,
      rules: group.rules.filter((_, itemIndex) => itemIndex !== index),
    });
  const addRule = () =>
    onChange({
      ...group,
      rules: [
        ...group.rules,
        {
          id: crypto.randomUUID(),
          field: fields[0] ?? "name",
          operator: "contains",
          value: "",
        },
      ],
    });
  const addGroup = () =>
    onChange({ ...group, rules: [...group.rules, createGroup()] });
  return (
    <div
      className={`space-y-2 rounded border p-3 ${nested ? "ml-3 bg-muted/20" : ""}`}
    >
      <div className="flex items-center gap-2 text-sm">
        <span>Match</span>
        <Select
          value={group.operator}
          onValueChange={(value) =>
            onChange({ ...group, operator: value as FilterGroup["operator"] })
          }
        >
          <SelectTrigger className="w-24">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="AND">all (AND)</SelectItem>
            <SelectItem value="OR">any (OR)</SelectItem>
          </SelectContent>
        </Select>
      </div>
      {group.rules.map((rule, index) =>
        "rules" in rule ? (
          <div key={rule.id}>
            <FilterGroupEditor
              group={rule}
              fields={fields}
              nested
              onChange={(updated) => updateRule(index, updated)}
            />
            <Button size="sm" variant="ghost" onClick={() => removeRule(index)}>
              Remove group
            </Button>
          </div>
        ) : (
          <div className="flex flex-wrap items-center gap-2" key={rule.id}>
            <Select
              value={rule.field}
              onValueChange={(value) =>
                updateRule(index, { ...rule, field: value })
              }
            >
              <SelectTrigger className="w-36">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {fields.map((field) => (
                  <SelectItem key={field} value={field}>
                    {field}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select
              value={rule.operator}
              onValueChange={(value) =>
                updateRule(index, { ...rule, operator: value })
              }
            >
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {operators.map((operator) => (
                  <SelectItem key={operator} value={operator}>
                    {operator.replaceAll("_", " ")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {!["is_empty", "is_not_empty"].includes(rule.operator) && (
              <Input
                className="w-48"
                value={rule.value}
                onChange={(event) =>
                  updateRule(index, { ...rule, value: event.target.value })
                }
                placeholder="Value"
              />
            )}
            <Button size="sm" variant="ghost" onClick={() => removeRule(index)}>
              Remove
            </Button>
          </div>
        ),
      )}
      <div className="flex gap-2">
        <Button size="sm" variant="outline" onClick={addRule}>
          Add condition
        </Button>
        <Button size="sm" variant="outline" onClick={addGroup}>
          Add nested group
        </Button>
      </div>
    </div>
  );
}
