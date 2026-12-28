import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import ts from "typescript";

const source = readFileSync(new URL("./kanban-deals.ts", import.meta.url), "utf8");
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext } }).outputText;
const { moveDealInStagePage } = await import(
  `data:text/javascript;base64,${Buffer.from(compiled).toString("base64")}`
);

const deal = { id: 7, name: "Acme renewal", stageId: 1 };
const other = { id: 8, name: "Other", stageId: 2 };

test("moving a deal removes it from the source and inserts it once in the destination", () => {
  const source = { deals: [deal], total: 1 };
  const destination = { deals: [other], total: 1 };
  assert.deepEqual(moveDealInStagePage(source, deal, 1, 1, 2, 50), { deals: [], total: 0 });
  const moved = moveDealInStagePage(destination, deal, 2, 1, 2, 50);
  assert.deepEqual(moved, { deals: [{ ...deal, stageId: 2 }, other], total: 2 });
  assert.deepEqual(moveDealInStagePage(moved, deal, 2, 1, 2, 50), moved);
  assert.deepEqual(source.deals, [deal]);
  assert.deepEqual(destination.deals, [other]);
});

test("a move respects search, unrelated stages, and page limits", () => {
  const page = { deals: [other], total: 1 };
  assert.equal(moveDealInStagePage(page, deal, 2, 1, 2, 50, "other"), page);
  assert.equal(moveDealInStagePage(page, deal, 3, 1, 2, 50), page);
  assert.equal(moveDealInStagePage(page, deal, 2, 2, 2, 50), page);
  assert.deepEqual(moveDealInStagePage(page, deal, 2, 1, 2, 1, "ACME"), {
    deals: [{ ...deal, stageId: 2 }], total: 2,
  });
});
