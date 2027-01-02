export const fields = {
  leads: "firstName,lastName,email,phone,companyName,jobTitle,source,leadScore",
  contacts: "firstName,lastName,email,contactNumber,jobTitle,companyName,ownerId",
  companies: "name,domain,industry,city,state,country,ownerId",
  deals: "name,pipelineId,stageId,amount,currency,closeDate,ownerId",
};
export type Resource = keyof typeof fields;

export function readCsv(text: string, resource: Resource) {
  const rows: string[][] = [];
  let row: string[] = [], cell = "", quoted = false, closed = false;
  text = text.replace(/^\uFEFF/, "") + "\n";
  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i+1] === '"') { cell += '"'; i++; }
      else { quoted = false; closed = true; }
    } else if (char === "," || char === "\n" || char === "\r") {
      row.push(cell.trim());
      cell = "";
      closed = false;
      if (char !== ",") {
        if (row.some(Boolean)) rows.push(row);
        row = [];
        if (char === "\r" && text[i+1] === "\n") i++;
      }
    } else if (closed) throw new Error("Unexpected text after a closing quote.");
    else if (char === '"' && !cell) quoted = true;
    else cell += char;
  }
  if (quoted || rows.length < 2) throw new Error("Check CSV quotes, headers and rows.");
  const header = rows.shift()!;
  const allowed = fields[resource].split(",");
  if (new Set(header).size !== header.length || header.some(key => !allowed.includes(key)))
    throw new Error("Use unique headers from the CSV template.");
  return rows.map((values, index) => {
    if (values.length !== header.length) throw new Error("Wrong column count in row " + (index+2));
    const result: Record<string, string | number> = {};
    header.forEach((key, col) => {
      const value = values[col];
      if (!value) return;
      if (key.endsWith("Id") || key === "amount" || key === "leadScore") {
        const n = Number(value);
        if (!Number.isFinite(n) || (key.endsWith("Id") && (!Number.isSafeInteger(n) || n < 1)))
          throw new Error("Invalid " + key + " in row " + (index+2));
        result[key] = n;
      } else result[key] = value.replace(/^'(?=[=+@-])/, "");
    });
    return result;
  });
}

export function csvCell(input: unknown) {
  const value = String(input ?? "");
  const safe = /^\s*[=+@-]/.test(value) ? "'" + value : value;
  return '"' + safe.replace(/"/g, '""') + '"';
}
