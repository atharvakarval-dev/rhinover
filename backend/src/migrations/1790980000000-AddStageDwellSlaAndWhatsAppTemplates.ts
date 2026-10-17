import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddStageDwellSlaAndWhatsAppTemplates1790980000000 implements MigrationInterface {
  name = 'AddStageDwellSlaAndWhatsAppTemplates1790980000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Stage dwell SLA limit on stages
    await queryRunner.query(
      `ALTER TABLE "stages" ADD COLUMN IF NOT EXISTS "max_dwell_hours" integer;`,
    );

    // 2. Deal stage dwell SLA tracking
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "stage_entered_at" TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP;`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "stage_dwell_due_at" TIMESTAMP WITH TIME ZONE;`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "stage_dwell_status" character varying(20) NOT NULL DEFAULT 'NOT_APPLICABLE';`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "stage_dwell_breached_at" TIMESTAMP WITH TIME ZONE;`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_deals_stage_dwell_status" ON "deals" ("organization_id", "stage_dwell_status");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_deals_stage_dwell_due" ON "deals" ("stage_dwell_due_at");`,
    );

    // 3. WhatsApp Inbound Auto-Reply Settings
    await queryRunner.query(
      `ALTER TABLE "crm_whatsapp_settings" ADD COLUMN IF NOT EXISTS "auto_reply_enabled" boolean NOT NULL DEFAULT true;`,
    );
    await queryRunner.query(
      `ALTER TABLE "crm_whatsapp_settings" ADD COLUMN IF NOT EXISTS "auto_reply_template" text DEFAULT 'Hi {{firstName}}, thank you for reaching out to {{companyName}}! We have received your inquiry regarding "{{requirement}}" and our team will connect with you shortly.';`,
    );

    // 4. WhatsApp Reusable & Custom Templates Table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "crm_whatsapp_templates" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "name" character varying(120) NOT NULL,
        "category" character varying(64) NOT NULL DEFAULT 'INBOUND_INQUIRY',
        "body" text NOT NULL,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "pk_crm_whatsapp_templates_id" PRIMARY KEY ("id"),
        CONSTRAINT "fk_crm_whatsapp_templates_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      );
    `);
    await queryRunner.query(
      `ALTER TABLE "crm_whatsapp_templates" ADD COLUMN IF NOT EXISTS "created_by" integer;`,
    );
    await queryRunner.query(
      `ALTER TABLE "crm_whatsapp_templates" ADD COLUMN IF NOT EXISTS "updated_by" integer;`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_whatsapp_templates_org" ON "crm_whatsapp_templates" ("organization_id");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_whatsapp_templates";`);
    await queryRunner.query(`ALTER TABLE "crm_whatsapp_settings" DROP COLUMN IF EXISTS "auto_reply_template";`);
    await queryRunner.query(`ALTER TABLE "crm_whatsapp_settings" DROP COLUMN IF EXISTS "auto_reply_enabled";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_deals_stage_dwell_due";`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_deals_stage_dwell_status";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "stage_dwell_breached_at";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "stage_dwell_status";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "stage_dwell_due_at";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "stage_entered_at";`);
    await queryRunner.query(`ALTER TABLE "stages" DROP COLUMN IF EXISTS "max_dwell_hours";`);
  }
}
