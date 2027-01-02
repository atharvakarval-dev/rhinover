"use client";
import { useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { api } from "@/config/http-api/http-api";
import { fields, readCsv, csvCell, type Resource } from "@/lib/crm-csv";
import { refreshCrm } from "@/hooks/http-api/refresh-crm";

function download(name: string, rows: string[]) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob(["\uFEFF" + rows.join("\r\n")], { type: "text/csv;charset=utf-8" }));
  link.download = name + ".csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
}

export function CrmCsv({ resource }: { resource: Resource }) {
  const client = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function exportRows() {
    setBusy(true);
    const lines = [fields[resource]];
    const seen = new Set<number>();
    try {
      for (let skip = 0; ; ) {
        const { data } = await api.get(resource, { params: { skip, take: 50 } });
        const rows = data[resource] ?? data.data;
        if (!Array.isArray(rows) || typeof data.total !== "number") throw new Error();
        for (const row of rows) {
          if (!row.id || seen.has(row.id)) throw new Error();
          seen.add(row.id);
          lines.push(fields[resource].split(",").map(key =>
            csvCell(row[key] ?? (key === "ownerId" ? row.owner?.id : ""))).join(","));
        }
        skip += rows.length;
        if (skip >= data.total) break;
        if (!rows.length) throw new Error();
      }
      download(resource, lines);
    } catch { toast.error("Export interrupted. Please retry."); }
    finally { setBusy(false); }
  }

  async function importRows(file: File) {
    setBusy(true);
    let created = 0;
    try {
      const rows = readCsv(await file.text(), resource);
      if (!window.confirm("Create " + rows.length + " " + resource + " in this workspace? This adds new records.")) return;
      for (const row of rows) {
        await api.post(resource, row);
        created++;
      }
      toast.success("Created " + created + " " + resource);
    } catch (error) {
      const message = (error as {response?: {data?: {message?: string}}}).response?.data?.message;
      toast.error(message ? "Stopped at row " + (created + 2) + ". " + created + " saved. " + message :
        created + " confirmed. " + (error instanceof Error ? error.message : "Check records before retrying."));
    } finally {
      if (created) await refreshCrm(client, resource + "-list", "leads-kanban", "kanban-stage-deals");
      setBusy(false);
    }
  }

  return <div className="flex gap-2 px-2 text-xs font-medium text-spruce-900">
    <button type="button" disabled={busy} onClick={() => download(resource + "-template", [fields[resource]])}>Template</button>
    <button type="button" disabled={busy} onClick={() => input.current?.click()}>Import CSV</button>
    <button type="button" disabled={busy} onClick={exportRows}>Export all</button>
    <input hidden ref={input} type="file" accept=".csv" onChange={event => {
      const file = event.target.files?.[0];
      event.target.value = "";
      if (file) void importRows(file);
    }} />
  </div>;
}
