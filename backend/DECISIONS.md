# Implementation decisions

## 2026-10-01: baseline migration and development database

- The configured development database contains 41 public tables and 328 rows. Since application data exists, preserve the current schema and rows; do not drop or recreate `public`.
- Generate and verify the single baseline migration on the explicitly authorized `rhinover_scratch` database. Mark that baseline as already applied in the development `typeorm_migrations` table after confirming its exact migration name and that it is not already recorded.
- No source reference to `stages.category` exists in `backend/src` or `frontend`; do not add an entity property for it.
- The requested audit/progress documents at the workspace root are outside the allowed edit directories. Keep the decision and progress records under `backend/`.

## 2026-10-01: verification and lint findings

- `npm run build` for the backend and `npm test -- --runInBand` pass. The three e2e suites pass with `--detectOpenHandles` against `rhinover_scratch`; the dashboard cron task is stopped by Nest shutdown so Jest exits cleanly.
- `next build` completes and `tsc --noEmit` passes. The frontend full lint command exits successfully but currently reports 321 warnings, including warnings in untouched components and services.
- Backend lint currently reports 316 errors and 22 warnings after fixing migration formatting and typing the current-user CLS context. The Module 1 backend files and their e2e tests pass lint with zero warnings; remaining full-project findings are concentrated in existing task, email, activity, note, and shared utility code.
- Do not weaken ESLint rules to make these counts disappear. Module 1 remains open until the requested full-project gates are met.

## 2026-10-02: custom properties foundation

- Store definitions, groups, and values in separate organization-scoped tables. Values use JSONB because the supported property types have different scalar and array representations; this avoids adding tenant-defined columns to core CRM tables.
- The first supported record types are the current core objects: contacts, companies, and deals. Each value read/write resolves the record with both its ID and active organization ID.
- User-valued properties accept only users who are members of the active organization. Select values are checked against the definition's configured options.
- Required values are validated against the final merged value set on every update. Unique values are checked within the same organization, object type, and property; database uniqueness for values is not added because JSONB scalar normalization and case rules are property-specific.
- Property groups are organization-wide labels shared by the core object types. Definitions have their own object type, so a field is not implicitly shared between objects.
- The email provider filter received a type cast to its existing enum after the backend build exposed a pre-existing DTO/entity mismatch.
- Explicit `varchar` column types were added to existing enum-backed email and task association properties after full app boot/e2e uncovered PostgreSQL metadata inference failures. The existing migrations already define these columns as varchar.
- Full e2e now passes (including the app boot test) against `rhinover_scratch`. Full backend lint still fails on existing code outside the custom property module; the new backend module and e2e test pass targeted lint.

## 2026-10-02: Activity Timeline additive migrations

- Added organization-scoped note metadata/mentions, task recurrence, follows, and task queues with additive migrations. Applied them to `rhinover_scratch` and the configured populated development database; the new migrations ran successfully and added no destructive data operations.
- `rhinover_scratch` reports no TypeORM schema drift. The populated development database reports legacy differences: it has `stages.category`, nullable `users.first_name` and `users.password`, and a `deals.amount` precision that differs from entity metadata. Do not run schema synchronization or a generated migration that drops/rewrites these until each difference is reviewed for data preservation. In particular, retain the earlier decision not to model or drop `stages.category` without an explicit schema decision.
- The global frontend lint command exits 0 with pre-existing warnings. New timeline, record-detail integrations, and task-queue UI files pass targeted lint. The module remains open until the populated-database drift gate is resolved.

## 2026-10-02: Search and Views

- Global search, saved views, and recently viewed records are scoped to the active organization; recent records are also scoped to the active user. Shared views are visible only within their organization, and only the creator can edit or delete a view.
- Saved view filter fields and operators are resolved through an object-specific allowlist before SQL is constructed. Filter values remain query parameters; pagination is capped at 100 rows.
- `DB_SSL` now controls PostgreSQL SSL negotiation. SSL stays enabled by default. Set `DB_SSL=false` only for local PostgreSQL servers that do not support SSL; this was required to apply migrations to the local scratch and development databases.
- `AddSearchViews1790890244000` is applied to scratch and the populated development database. Scratch schema logging reports no drift. Populated development retains the four pre-existing differences listed above; do not synchronize these until reviewed for existing data preservation.
- `AddRecordTags1790890245000` adds organization-scoped record tags, and `RecordTagOrganizationForeignKey1790890246000` adds organization cascade cleanup. Bulk operations verify every selected ID belongs to the active organization before any update, and owner assignment checks organization membership.
