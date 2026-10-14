import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateErpnextIntegration1790940000000 implements MigrationInterface {
  name = 'CreateErpnextIntegration1790940000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "crm_erpnext_settings" (
        "id" SERIAL PRIMARY KEY,
        "organization_id" integer NOT NULL,
        "enabled" boolean NOT NULL DEFAULT false,
        "erpnext_site_url" character varying(255),
        "api_key" character varying(128),
        "api_secret" character varying(255),
        "company" character varying(255),
        "customer_group" character varying(100) NOT NULL DEFAULT 'Commercial',
        "default_price_list" character varying(100) NOT NULL DEFAULT 'Standard Selling',
        "sync_products" boolean NOT NULL DEFAULT false,
        "auto_create_customer_on_won" boolean NOT NULL DEFAULT true,
        "webhook_secret" character varying(128),
        "status" character varying(32) NOT NULL DEFAULT 'DISCONNECTED',
        "last_sync_at" TIMESTAMPTZ,
        "last_error_message" text,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_crm_erpnext_settings_org" UNIQUE ("organization_id"),
        CONSTRAINT "FK_crm_erpnext_settings_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_erpnext_settings_org_id" ON "crm_erpnext_settings" ("organization_id");
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "crm_erpnext_sync_logs" (
        "id" SERIAL PRIMARY KEY,
        "organization_id" integer NOT NULL,
        "direction" character varying(20) NOT NULL,
        "entity_type" character varying(32) NOT NULL,
        "record_id" integer,
        "remote_docname" character varying(255),
        "status" character varying(20) NOT NULL DEFAULT 'PENDING',
        "payload" jsonb,
        "response" jsonb,
        "error_message" text,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT now(),
        CONSTRAINT "FK_crm_erpnext_sync_logs_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_erpnext_sync_logs_org_id" ON "crm_erpnext_sync_logs" ("organization_id");
      CREATE INDEX IF NOT EXISTS "idx_erpnext_sync_logs_created_at" ON "crm_erpnext_sync_logs" ("created_at");
    `);

    await queryRunner.query(`
      ALTER TABLE "products" ADD COLUMN IF NOT EXISTS "erpnext_item_code" character varying(140);
      ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "erpnext_customer_id" character varying(140);
      ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "erpnext_quotation_id" character varying(140);
      ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "erpnext_invoice_id" character varying(140);
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "deals" DROP COLUMN IF EXISTS "erpnext_invoice_id";
      ALTER TABLE "deals" DROP COLUMN IF EXISTS "erpnext_quotation_id";
      ALTER TABLE "deals" DROP COLUMN IF EXISTS "erpnext_customer_id";
      ALTER TABLE "products" DROP COLUMN IF EXISTS "erpnext_item_code";
      DROP TABLE IF EXISTS "crm_erpnext_sync_logs";
      DROP TABLE IF EXISTS "crm_erpnext_settings";
    `);
  }
}
