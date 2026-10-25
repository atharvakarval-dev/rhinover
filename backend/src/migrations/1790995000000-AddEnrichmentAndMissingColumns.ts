import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddEnrichmentAndMissingColumns1790995000000 implements MigrationInterface {
  name = 'AddEnrichmentAndMissingColumns1790995000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create Enums
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE companies_enrichment_status_enum AS ENUM ('PENDING', 'RUNNING', 'COMPLETE', 'FAILED', 'SKIPPED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE contacts_enrichment_status_enum AS ENUM ('PENDING', 'RUNNING', 'COMPLETE', 'FAILED', 'SKIPPED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;

      DO $$ BEGIN
        CREATE TYPE enrichment_tasks_status_enum AS ENUM ('PENDING', 'RUNNING', 'COMPLETE', 'FAILED', 'SKIPPED');
      EXCEPTION WHEN duplicate_object THEN null;
      END $$;
    `);

    // 2. Add columns to companies
    await queryRunner.query(`
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "icon_url" VARCHAR(500) NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "icon_dark_url" VARCHAR(500) NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "icon_tone" VARCHAR(50) NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "description" TEXT NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "linkedin_url" VARCHAR(500) NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "twitter_url" VARCHAR(500) NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "github_url" VARCHAR(500) NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "enrichment_status" companies_enrichment_status_enum NOT NULL DEFAULT 'PENDING';
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "enriched_at" TIMESTAMPTZ NULL;
      ALTER TABLE "companies" ADD COLUMN IF NOT EXISTS "enrichment_error" TEXT NULL;
    `);

    // 3. Add columns to contacts
    await queryRunner.query(`
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "image_url" VARCHAR(500) NULL;
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "linkedin_url" VARCHAR(500) NULL;
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "twitter_url" VARCHAR(500) NULL;
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "github_url" VARCHAR(500) NULL;
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "seniority" VARCHAR(100) NULL;
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "job_function" VARCHAR(100) NULL;
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "enrichment_status" contacts_enrichment_status_enum NOT NULL DEFAULT 'PENDING';
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "enriched_at" TIMESTAMPTZ NULL;
      ALTER TABLE "contacts" ADD COLUMN IF NOT EXISTS "enrichment_error" TEXT NULL;
    `);

    // 4. Missing columns in agent tables
    await queryRunner.query(`
      ALTER TABLE "agent_conversations" ADD COLUMN IF NOT EXISTS "company_id" INTEGER NULL;
      ALTER TABLE "contact_briefs" ADD COLUMN IF NOT EXISTS "company_id" INTEGER NULL;
      ALTER TABLE "contact_facts" ADD COLUMN IF NOT EXISTS "deal_id" INTEGER NULL;
    `);

    // 5. Company Enrichments Table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "company_enrichments" (
        "id" SERIAL PRIMARY KEY,
        "created_by" INTEGER NULL,
        "updated_by" INTEGER NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "organization_id" INTEGER NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
        "company_id" INTEGER NOT NULL REFERENCES "companies"("id") ON DELETE CASCADE,
        "source" VARCHAR(255) NOT NULL DEFAULT 'automated',
        "raw" JSONB NULL,
        "fetched_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_company_enrichments_org_company" ON "company_enrichments"("organization_id", "company_id");
    `);

    // 6. Enrichment Tasks Table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "enrichment_tasks" (
        "id" SERIAL PRIMARY KEY,
        "created_by" INTEGER NULL,
        "updated_by" INTEGER NULL,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "organization_id" INTEGER NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
        "company_id" INTEGER NULL REFERENCES "companies"("id") ON DELETE CASCADE,
        "contact_id" INTEGER NULL REFERENCES "contacts"("id") ON DELETE CASCADE,
        "kind" VARCHAR(255) NOT NULL,
        "status" enrichment_tasks_status_enum NOT NULL DEFAULT 'PENDING',
        "attempts" INTEGER NOT NULL DEFAULT 0,
        "priority" INTEGER NOT NULL DEFAULT 0,
        "leased_until" TIMESTAMPTZ NULL,
        "started_at" TIMESTAMPTZ NULL,
        "finished_at" TIMESTAMPTZ NULL,
        "due_at" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "error_message" TEXT NULL,
        "metadata" JSONB NULL
      );
      CREATE INDEX IF NOT EXISTS "idx_enrichment_tasks_org_status" ON "enrichment_tasks"("organization_id", "status");
      CREATE INDEX IF NOT EXISTS "idx_enrichment_tasks_due_at" ON "enrichment_tasks"("due_at");
      CREATE INDEX IF NOT EXISTS "idx_enrichment_tasks_company" ON "enrichment_tasks"("company_id");
      CREATE INDEX IF NOT EXISTS "idx_enrichment_tasks_contact" ON "enrichment_tasks"("contact_id");
    `);
  }

  public async down(): Promise<void> {}
}
