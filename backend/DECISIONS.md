# Implementation decisions

## 2026-10-01: baseline migration and development database

- The configured development database contains 41 public tables and 328 rows. Since application data exists, preserve the current schema and rows; do not drop or recreate `public`.
- Generate and verify the single baseline migration on the explicitly authorized `rhinover_scratch` database. Mark that baseline as already applied in the development `typeorm_migrations` table after confirming its exact migration name and that it is not already recorded.
- No source reference to `stages.category` exists in `backend/src` or `frontend`; do not add an entity property for it.
- The requested audit/progress documents at the workspace root are outside the allowed edit directories. Keep the decision and progress records under `backend/`.
