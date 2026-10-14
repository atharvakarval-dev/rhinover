import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateSlaEngine1790920000000 implements MigrationInterface {
  name = 'CreateSlaEngine1790920000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "sla_policies" (
        "id" SERIAL PRIMARY KEY,
        "organization_id" integer NOT NULL,
        "name" character varying(255) NOT NULL,
        "description" text,
        "first_response_minutes" integer NOT NULL DEFAULT 60,
        "business_hours_only" boolean NOT NULL DEFAULT true,
        "timezone" character varying(64) NOT NULL DEFAULT 'UTC',
        "working_hours" jsonb NOT NULL DEFAULT '{}',
        "holidays" jsonb NOT NULL DEFAULT '[]',
        "applies_to_sources" jsonb NOT NULL DEFAULT '[]',
        "applies_to_temperatures" jsonb NOT NULL DEFAULT '[]',
        "priority" integer NOT NULL DEFAULT 100,
        "escalation_user_id" integer,
        "is_default" boolean NOT NULL DEFAULT false,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_sla_policies_org_id" ON "sla_policies" ("organization_id");
      CREATE INDEX IF NOT EXISTS "idx_sla_policies_org_active" ON "sla_policies" ("organization_id", "is_active");
    `);

    await queryRunner.query(`
      ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "sla_policy_id" integer;
      ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "sla_status" character varying(20) NOT NULL DEFAULT 'NOT_APPLICABLE';
      ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "sla_due_at" TIMESTAMPTZ;
      ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "first_response_at" TIMESTAMPTZ;
      ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "sla_breached_at" TIMESTAMPTZ;
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_leads_sla_pending_due"
      ON "leads" ("sla_due_at")
      WHERE "sla_status" = 'PENDING' AND "first_response_at" IS NULL;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_leads_sla_pending_due";
      ALTER TABLE "leads" DROP COLUMN IF EXISTS "sla_breached_at";
      ALTER TABLE "leads" DROP COLUMN IF EXISTS "first_response_at";
      ALTER TABLE "leads" DROP COLUMN IF EXISTS "sla_due_at";
      ALTER TABLE "leads" DROP COLUMN IF EXISTS "sla_status";
      ALTER TABLE "leads" DROP COLUMN IF EXISTS "sla_policy_id";
      DROP TABLE IF EXISTS "sla_policies";
    `);
  }
}
