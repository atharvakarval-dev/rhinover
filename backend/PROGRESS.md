# Rhinover implementation progress

## Phase 2, Module 1: Core objects and associations

- A single baseline migration covers the current entity set, including record associations and soft-delete columns.
- The baseline was generated and validated on `rhinover_scratch`: migration up, no-change generation check, revert, and re-run succeeded. The app also booted against that schema with synchronization disabled.
- The configured development database has 328 existing rows across 41 public tables. Its schema was preserved, and the baseline migration was recorded as applied as directed for the populated-database branch.
- Contact, company, deal, and association services now scope record reads and writes to the active organization. Archived records are explicitly filtered from list, search, lookup, rollup, and association paths; restore endpoints are organization scoped.
- Association unit/e2e coverage includes cross-tenant read/create/delete, archived targets, and duplicate edge behavior. Contact e2e coverage includes archived records hidden from list/get/search and archive/restore round trip.
- Dashboard cron task now stops on Nest shutdown; `--detectOpenHandles` e2e run exits cleanly.
- Current checks: backend build, unit tests, all e2e tests, frontend production build, and frontend `tsc --noEmit` pass. Full backend/frontend lint still has existing project-wide issues; do not mark Module 1 locked until those gates are green.
- `stages.category` is not referenced by backend entity/DTO or frontend code and was not added.

## Next

Continue with Phase 2 Module 3, Lists and Segments. Keep the ticket timeline adapter for Module 13, when the ticket object exists. The populated development database still has four legacy schema differences documented in DECISIONS.md; do not auto-synchronize them.

## Phase 2, Module 1: Activity timeline (in progress)

- Added a tenant-scoped unified timeline endpoint for contacts, companies, and deals, with activity-type filters, stable cursor pagination, actor details, note/task/email rows, and call/meeting rows.
- Added call and meeting logging with subject, outcome, duration, optional HTTP(S) recording link, and notes. Added record follow/unfollow/status endpoints and a follow control in the record timeline UI.
- Extended notes with pinned state, tags, and tenant-member mentions. Mentioned users receive in-app notifications; timeline rows show the pin and tags.
- Extended recurring tasks, completion-based next-task creation, and a My Tasks endpoint/view. Existing task priority and reminder fields remain available.
- Added organization-scoped task queues with create/list, ordered task membership, add/remove, and a task-page queue manager. Queue and task lookups are checked against the active organization.
- Added migrations `AddActivityTimelineNoteFields1790890242353` and `AddTaskQueues1790890243000`. Both apply on `rhinover_scratch`; migration discovery reports them applied, and TypeORM schema logging reports no drift.
- Current backend gates: build, lint, 6 unit suites / 14 tests, and 5 e2e suites / 14 tests with `--detectOpenHandles` pass. Frontend production build, `tsc --noEmit`, and full lint exit 0. Full lint retains two existing warnings in the shared data table and searchable select.
- Applied both additive migrations to the configured populated development database and to `rhinover_scratch`; migration discovery shows all four migrations applied on both. `rhinover_scratch` reports no schema drift. The populated database still reports four pre-existing differences: `stages.category` would be dropped, `users.first_name` and `users.password` would become non-null, and `deals.amount` would change precision. Do not auto-apply these synchronization changes; the `stages.category` decision is recorded below.
- Still outstanding: resolve the populated database's four legacy schema differences without changing existing data; add ticket rows when Module 13 introduces tickets. Module 1 remains open until the final database drift gate is resolved.

## Phase 2, Module 2: Search and views (in progress)

- Added tenant-scoped global search for contacts, companies, and deals. Search results omit archived records and use bounded result counts.
- Added a Ctrl/Cmd+K palette for CRM records, workspace settings, actions, and recent records. Contact, company, and deal detail visits are recorded per user and tenant.
- Added saved view APIs and UI for private/shared/default views, nested AND/OR conditions, draggable columns, server-side filtering/sorting/pagination, and CSV export of selected or current-page rows.
- Added additive migrations `AddSearchViews1790890244000`, `AddRecordTags1790890245000`, and `RecordTagOrganizationForeignKey1790890246000`; applied them to `rhinover_scratch` and the populated development database. Scratch schema logging reports no drift.
- Added bulk owner assignment with organization membership validation, allowlisted property updates, tenant-scoped tags, and soft archive for contacts, companies, and deals. Saved-view results include record tags.
- Added service tests for tenant-scoped search, recently viewed records, and bulk action isolation. Backend build/lint/unit/e2e and frontend build/type-check/lint pass; full frontend lint retains two existing shared-component warnings.
- Still outstanding: sequence enrollment (there is no sequence subsystem yet), saved-view integration in each primary list page, and custom-property bulk updates. The saved view page already provides nested filters, private/shared/default state, column ordering, paginated results, selection, and CSV export.

## Phase 2, Module 1: Custom properties (in progress)

- Added tenant-scoped property groups, definitions, and per-record values, including indexes and a reversible migration.
- Added authenticated API routes for listing/creating groups and definitions, and reading/updating values on tenant-owned contacts, companies, and deals.
- Added validation for supported field types, required/unique rules, option values, text/number constraints, URL/date values, and organization user membership.
- Added a settings page to create groups and properties and a record detail editor for contacts, companies, and deals.
- Added service and controller e2e coverage, including a cross-tenant record lookup check.
- Backend build, all unit tests (3 suites / 8 tests), and all e2e tests (4 suites / 9 tests with `--detectOpenHandles`) pass. The frontend production build and type-check pass; the full frontend lint exits 0 with existing project warnings.
- Applied the migration to `rhinover_scratch`, confirmed migration discovery shows it applied, verified migration generation reports no schema changes, and confirmed the backend boots with synchronization disabled.
- Still outstanding for this module: property edit/archive, dynamic list columns and filters, import mapping integration, and a development seed. Full backend lint now exits 0; full frontend lint exits 0 with two existing shared-component warnings.

## Phase 2 module tracker

1. Activity timeline — in progress (see above)
2. Search and views — in progress (see above)
3. Lists and segments — not started
4. Import/export and data quality — not started
5. RBAC deepening — not started
6. Products and quotes — not started
7. Deal approvals — not started
8. Lead management — not started
9. Calendar and meetings — not started
10. Automation — not started
11. Reporting and forecasting — not started
12. AI assist — not started
13. Support tickets — not started
14. Documents and sales enablement — not started
15. Custom objects — not started
16. Marketing Lite — not started
17. Customer portal — not started
18. Platform and security — not started
19. SaaS and white-label — not started
20. UX polish — not started

Custom properties — in progress as a supporting foundation (see earlier section): edit/archive, list columns and filters, import mapping, and a development seed remain.
