import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLeadSyncModule1790960000000 implements MigrationInterface {
  name = 'CreateLeadSyncModule1790960000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Alter leads table to add facebook_lead_id and facebook_form_id
    await queryRunner.query(
      `ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "facebook_lead_id" character varying(128);`,
    );
    await queryRunner.query(
      `ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "facebook_form_id" character varying(128);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_leads_org_facebook_lead_id" ON "leads" ("organization_id", "facebook_lead_id");`,
    );

    // 2. Create crm_facebook_pages table
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_facebook_pages" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "page_id" character varying(128) NOT NULL,
        "page_name" character varying(255) NOT NULL,
        "access_token" text NOT NULL,
        "category" character varying(128),
        "enabled" boolean NOT NULL DEFAULT true,
        CONSTRAINT "PK_crm_facebook_pages" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_crm_facebook_pages_org_page" UNIQUE ("organization_id", "page_id"),
        CONSTRAINT "FK_crm_facebook_pages_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_facebook_pages_page_id" ON "crm_facebook_pages" ("page_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_facebook_pages_org" ON "crm_facebook_pages" ("organization_id");`,
    );

    // 3. Create crm_facebook_lead_forms table
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_facebook_lead_forms" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "page_id" character varying(128) NOT NULL,
        "form_id" character varying(128) NOT NULL,
        "form_name" character varying(255) NOT NULL,
        "field_mapping" jsonb NOT NULL DEFAULT '{}',
        "auto_assign_user_id" integer,
        "default_lead_status" character varying(32) NOT NULL DEFAULT 'NEW',
        "enabled" boolean NOT NULL DEFAULT true,
        "last_synced_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "PK_crm_facebook_lead_forms" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_crm_facebook_lead_forms_org_form" UNIQUE ("organization_id", "form_id"),
        CONSTRAINT "FK_crm_facebook_lead_forms_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_crm_facebook_lead_forms_assignee" FOREIGN KEY ("auto_assign_user_id") REFERENCES "users"("id") ON DELETE SET NULL
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_facebook_lead_forms_form_id" ON "crm_facebook_lead_forms" ("form_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_facebook_lead_forms_org" ON "crm_facebook_lead_forms" ("organization_id");`,
    );

    // 4. Create crm_lead_sync_logs table
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_lead_sync_logs" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "source" character varying(64) NOT NULL DEFAULT 'Facebook',
        "leadgen_id" character varying(128),
        "form_id" character varying(128),
        "payload" jsonb,
        "status" character varying(32) NOT NULL DEFAULT 'success',
        "error_reason" text,
        "retry_count" integer NOT NULL DEFAULT 0,
        "created_lead_id" integer,
        CONSTRAINT "PK_crm_lead_sync_logs" PRIMARY KEY ("id"),
        CONSTRAINT "FK_crm_lead_sync_logs_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_crm_lead_sync_logs_lead" FOREIGN KEY ("created_lead_id") REFERENCES "leads"("id") ON DELETE SET NULL
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_lead_sync_logs_org" ON "crm_lead_sync_logs" ("organization_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_lead_sync_logs_status" ON "crm_lead_sync_logs" ("organization_id", "status");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_lead_sync_logs"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_facebook_lead_forms"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_facebook_pages"`);
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_leads_org_facebook_lead_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "leads" DROP COLUMN IF EXISTS "facebook_form_id"`,
    );
    await queryRunner.query(
      `ALTER TABLE "leads" DROP COLUMN IF EXISTS "facebook_lead_id"`,
    );
  }
}
