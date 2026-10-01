# Rhinover Phase 0 Audit

**Scope:** read-only review of `backend` and `frontend`. No application code was changed. Build and lint/type-check commands were run as audit checks; tests were not run.

**Audit file location:** `backend/AUDIT.md`. The requested `A:\Rhinover\AUDIT.md` is outside the stated read/edit boundary (only `backend` and `frontend`), so this report is stored in the nearest permitted location.

## 1. Bugs and build/lint findings

### High severity

- **Schema auto-sync is enabled and there are no migration files.** `backend/src/config/database.config.ts` sets `synchronize: true`. The ORM can mutate the live schema on startup, and there is no migration history for reproducible deployment or existing-schema validation.
- **Deal writes accept foreign-tenant references.** `backend/src/modules/deals/deal.service.ts` writes `pipelineId`, `stageId`, `ownerId`, `companyIds`, and `contactIds` from the DTO without validating that each referenced record belongs to the active organization. `Deal.findOne` then loads the associated company/contact/owner/pipeline/stage by global ID. A user can create a deal linked to another tenant's records, or update a deal to point at a foreign pipeline/stage/owner. This creates a cross-tenant read path through the deal detail response.
- **Contact/company references and owner assignment are not consistently validated.** `backend/src/modules/contacts/contact.service.ts` accepts `companyId` and `ownerId` without tenant membership checks. `backend/src/modules/companies/company.service.ts` contains a TODO acknowledging missing owner validation. Both entities load those relations in record responses.
- **Dashboard stage lookups are not tenant-scoped.** `backend/src/modules/dashboard/dashboard.service.ts` queries `Stage` by name without joining/filtering by `Pipeline.organizationId` in `getOpenDealsCount`, `getWonDealsCount`, `getLostDealsCount`, and `getPipelineValue`. The resulting global stage IDs can make tenant metrics incorrect and reads stage rows from other organizations.
- **A webhook accepts unauthenticated requests if its signing secret is absent.** `backend/src/modules/integrations/calendly/calendly.controller.ts` skips signature verification when `CALENDLY_WEBHOOK_SECRET` is unset. Its body is typed `any`, so the global DTO validation pipe does not validate its payload.

### Broken frontend/API behavior

- The Notes page calls `GET /notes` and `GET /notes/:id` (`frontend/services/notes/notes-service.ts`), but `backend/src/modules/notes/note.controller.ts` only implements create, patch, and delete. The page/list/detail data paths therefore target missing endpoints.
- The task client calls `GET /tasks/:id` (`frontend/services/tasks/tasks-service.ts`), but `backend/src/modules/tasks/task.controller.ts` has no detail route.
- The onboarding page's “Use Rhinover / Start Free” card shows an alert saying the flow is coming soon and redirects to `/` (`frontend/app/onboarding/page.tsx`). This is a dead/fake handler.
- Pipeline detail renders a hardcoded `35` in the “Used In” column (`frontend/containers/pipelines/detail/detail.tsx`). Its save handler does call the existing update mutation, but a stale TODO implies otherwise and there is no stage-usage endpoint powering that value.
- The playground route deliberately contains mock search data (`frontend/containers/plyaground/playground.tsx`). It is a demo route, not a CRM workflow, but it remains in the shipped app.
- The dashboard calculates deal counts/value and displays nurture/stale-deal data from APIs. Other Phase 2 reporting measures are not present.

### Validation, response, and operational issues

- `frontend/next.config.ts` sets both `typescript.ignoreBuildErrors` and `eslint.ignoreDuringBuilds` to `true`; a green Next production build does not mean type checks or lint pass.
- Frontend `npx tsc --noEmit` fails with many type errors. Representative failures: missing import `@/services/associations/iassociations-service`; missing `UpdateDealContactRoleRequestType`/`UpdateDealContactRoleResponseType`; mismatched association models; `Date` versus `string` task form fields; and errors in pipeline, deals, notes, companies, and contact views. The config currently suppresses these during build.
- Frontend lint fails with **87 errors**, including React purity/ref and callback-order rules, invalid JSX apostrophes, and repeated use of `{}` as a type. The package script is `next lint`, which reports these failures and a missing Next ESLint plugin warning.
- Backend build passes. Backend lint was run without `--fix` because the package's `lint` script includes `--fix`; the non-mutating lint run reports **11,650 errors** (many repeated CRLF/prettier errors across files, plus unsafe typing in `backend/test/app.e2e-spec.ts`).
- Frontend build completes, but explicitly skips type validation and lint because of `next.config.ts` settings. It also warns that the root and frontend lockfiles are both present and chooses the root lockfile.
- `backend/src/modules/deals/deal.service.ts` records an update activity even when `changes` is empty, and its activity/action assignment logic tests changed IDs for truthiness, so valid falsy-like IDs would not be recorded correctly (IDs are normally positive, making the latter low impact).
- Error/empty-state handling is incomplete in multiple list/detail screens; the API hooks generally expose errors but views often only branch on loading and data presence.

## 2. Static, mocked, or disconnected frontend UI

- `frontend/app/onboarding/page.tsx`: fake “Start Free” action described above.
- `frontend/containers/plyaground/playground.tsx`: demo data and simulated async search.
- `frontend/containers/pipelines/detail/detail.tsx`: hardcoded stage usage count; displayed as product data.
- `frontend/containers/deals/activities/activities-tab.tsx`: tab presents a “created date range” filter but deal activities are not loaded there; the backend activity endpoint is not consumed by the CRM UI.
- There are static marketing/landing sections in `frontend/app/page.tsx` and `frontend/components/landing/**`; these are content, not CRM records.

## 3. Endpoint coverage and contract mismatches

### Frontend calls without matching backend routes

- `GET /notes`, `GET /notes/:id` — used by the Notes page; absent from `NoteController`.
- `GET /tasks/:id` — exposed by the task service and detail hook; absent from `TaskController`.
- Frontend also calls existing routes such as `/contacts/:id/notes`, `/deals/:id/tasks`, and pipeline CRUD. TypeScript failures show additional frontend DTO/type contract drift even where route paths exist.

### Backend routes without a CRM frontend consumer (based on route/service search)

- `GET /activities`.
- `GET /contacts/:id/emails`, `GET /companies/:id/tasks`, and `GET /companies/:id/emails`.
- Email account listing/provider/SMTP registration/OAuth callback, email sending and attachment download, and email association routes beyond click tracking.
- Notifications list/read routes; sender-domain routes; SDK API-key/config/deal routes; Calendly webhook.

Some unconsumed routes may be intended for integrations or external SDK consumers rather than the CRM frontend.

## 4. Tenant isolation, guards, validation, indexes, and keys

- Most normal controllers use `JwtAuthGuard`; auth endpoints are public by design and SDK endpoints use a separate API-key guard. The Calendly webhook is conditional-signature as noted above.
- Global DTO validation is enabled in `backend/src/main.ts` with whitelist, forbid-non-whitelisted, and transformation. It cannot validate an `any` webhook body; nested DTO fields need explicit nested validation where applicable.
- Deal, contact, and company foreign-key ownership is not consistently checked before writes (see high-severity findings). Existing record reads generally filter primary objects by `organizationId`, but relation IDs must be validated too.
- Organization-level roles exist, but ordinary controllers largely require only authentication. There are no per-object permission guards, and organization updates do not enforce admin-only permissions.
- `BaseEntity` has created/updated timestamps and actor IDs, but no `deletedAt`/soft-delete field. Contacts, companies, and deals have no soft-delete workflow; notes/tasks/pipelines use hard deletion.
- Explicit indexes exist on core organization IDs, selected deal/pipeline fields, and some associations. Gaps include composite organization-plus-owner/status/due-date access paths on tasks and organization-plus-read/time ordering on notifications. Polymorphic association target IDs cannot have ordinary single-table foreign keys; they require tenant-aware service validation. Core database constraints are presently managed implicitly by schema sync rather than migrations.
- Entities generally declare `ManyToOne` relations (which TypeORM can translate to foreign keys), but tenant consistency is not encoded in composite foreign keys. For example, a deal's `pipelineId`/`stageId` can refer to records owned by another tenant unless service validation prevents it.

## 5. Existing modules/entities and Phase 2 gap list

### Existing backend modules/entities

- Auth/users/organizations: `User`, `Organization`, `OrganizationUser`, OTP.
- CRM: `Contact`, `Company`, `Deal`, `DealContact`, `DealCompany`; contacts have a direct optional company relation.
- Sales: `Pipeline`, `Stage`; deals already store amount, currency, close date, owner, priority, and closed-lost reason.
- Work/history: `Task`, task associations, `Note`, note associations, `Activity`; email entities and associations.
- Platform/integrations: files, notifications, sender domains/emails, SDK API keys, Calendly integration, dashboard aggregates.

### Phase 2 gaps

1. **Core objects and associations:** the basic objects and deal-contact/deal-company joins exist. No generic association model, owner validation, lifecycle enum enforcement, or soft delete; contact-company is a nullable direct FK rather than a generic association.
2. **Custom properties:** absent.
3. **Pipelines:** multiple pipelines and configurable stages exist; stage history, stage change rules, win/loss workflow completeness, and fully validated tenant-safe persistence are missing. UI stage usage count is hardcoded.
4. **Activity timeline:** notes, tasks, email logs, and an activity entity exist. Calls/meetings/reminders and a unified timeline/assigned-to-me view are absent or incomplete.
5. **Search/views/filters:** list and basic search endpoints exist. Saved views, advanced multi-condition filters, column picker, bulk actions, and robust server-side sort/pagination coverage are absent/incomplete.
6. **Lists/segments:** absent.
7. **Import/export:** absent.
8. **Teams and RBAC:** organization membership roles exist, but teams and object-level permissions/visibility are absent.
9. **Automation:** no workflow persistence or background job queue. Calendly webhook automation is a one-off integration; dashboard cron service is present but does not provide workflow rules.
10. **Reporting:** current dashboard exposes totals, open/won/lost counts, pipeline value, nurture contacts, and stale deals. Pipeline value by stage, win rate, owner breakdown, activity counts, and revenue-over-time chart are absent.
11. **Platform:** notifications, API-key/SDK, Calendly inbound webhook, and file storage foundations exist. Audit log, in-app notification frontend, outbound webhooks, and record attachment coverage are incomplete.

## Audit checks run

- Backend: `npm run build` — passed.
- Backend: non-mutating `npx eslint "{src,apps,libs,test}/**/*.ts"` — failed with 11,650 errors; the configured `npm run lint` adds `--fix`, so it was not run to avoid changing files during Phase 0.
- Frontend: `npm run build` — completed, with type validation and lint skipped by Next config.
- Frontend: `npx tsc --noEmit` — failed with multiple type errors.
- Frontend: `npm run lint` — failed; non-mutating ESLint check reports 87 errors.
- No tests were run.

**Phase 0 stops here. Phase 1 has not started.**

## Phase 1 progress checkpoint (2026-10-01)

Phase 1 was authorized after this report. The following audit findings have
been addressed in the working tree:

- Deal create/update now validate organization ownership for pipeline, stage,
  owner membership, companies, and contacts. Contact and company writes validate
  their company/owner references. Dashboard stage aggregates are restricted to
  organization-owned pipelines, and pipeline stage updates reject foreign or
  duplicate stage IDs.
- Authenticated JWTs are rejected when they reference a missing organization
  membership. User and organization administration updates enforce the existing
  organization-admin role.
- Activity relation resolution is constrained to the current organization.
- Notes list/detail and task detail routes have been added using the existing
  response DTO conventions, and the notes UI now consumes the list response.
- The onboarding CTA now links to registration, the mock playground route
  redirects into the CRM, and the pipeline detail no longer displays a hardcoded
  stage usage count.
- Calendly webhook requests now fail closed when
  `CALENDLY_WEBHOOK_SECRET` is absent, and the request body uses a DTO.
- The frontend build checks are no longer suppressed in `next.config.ts`.

### Verification at this checkpoint

- Backend `npm run build`: passed.
- Backend `npm test -- --runInBand`: passed (1 existing test suite, 1 test).
- Backend lint: still fails with 693 errors and 50 warnings after the configured
  auto-fix run.
- Frontend TypeScript: still fails with 153 diagnostics.
- Frontend `npm run lint`: still fails with 84 errors (many React hooks/purity
  findings exposed after build lint suppression was removed).
- Frontend `npm run build`: compilation succeeds but the build fails during its
  lint/type validation stage.

Phase 1 is **not complete**. Remaining work includes the surfaced backend and
frontend lint/type errors, the unsigned webhook test, several UI/API contract
mismatches and error states, and migration-backed schema/index/foreign-key
remediation. `synchronize: true` remains enabled because no migration baseline
exists and changing the schema lifecycle safely requires a migration plan for
the already-synchronized database. No migration or data alteration was made.
