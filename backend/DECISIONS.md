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
