import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWhatsAppModule1790950000000 implements MigrationInterface {
  name = 'CreateWhatsAppModule1790950000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create crm_whatsapp_settings table
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_whatsapp_settings" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "waba_id" character varying(64),
        "phone_number_id" character varying(64),
        "access_token" character varying(512),
        "webhook_verify_token" character varying(128),
        "business_phone_number" character varying(32),
        "enabled" boolean NOT NULL DEFAULT false,
        CONSTRAINT "PK_crm_whatsapp_settings" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_crm_whatsapp_settings_org" UNIQUE ("organization_id"),
        CONSTRAINT "FK_crm_whatsapp_settings_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )`,
    );

    await queryRunner.query(
      `CREATE UNIQUE INDEX IF NOT EXISTS "idx_whatsapp_settings_org" ON "crm_whatsapp_settings" ("organization_id")`,
    );

    // 2. Create crm_whatsapp_messages table
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_whatsapp_messages" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "organization_id" integer NOT NULL,
        "message_id" character varying(128),
        "direction" character varying(20) NOT NULL DEFAULT 'outbound',
        "from_number" character varying(32) NOT NULL,
        "to_number" character varying(32) NOT NULL,
        "body" text NOT NULL,
        "media_url" text,
        "media_type" character varying(32),
        "status" character varying(20) NOT NULL DEFAULT 'sent',
        "template_name" character varying(128),
        "lead_id" integer,
        "deal_id" integer,
        "contact_id" integer,
        "sender_id" integer,
        "sent_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT "PK_crm_whatsapp_messages" PRIMARY KEY ("id"),
        CONSTRAINT "FK_crm_whatsapp_messages_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_crm_whatsapp_messages_lead" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_crm_whatsapp_messages_deal" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_crm_whatsapp_messages_contact" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_crm_whatsapp_messages_sender" FOREIGN KEY ("sender_id") REFERENCES "users"("id") ON DELETE SET NULL
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_whatsapp_messages_org" ON "crm_whatsapp_messages" ("organization_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_whatsapp_messages_lead" ON "crm_whatsapp_messages" ("lead_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_whatsapp_messages_deal" ON "crm_whatsapp_messages" ("deal_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_whatsapp_messages_contact" ON "crm_whatsapp_messages" ("contact_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_whatsapp_messages_wamid" ON "crm_whatsapp_messages" ("message_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_whatsapp_messages"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_whatsapp_settings"`);
  }
}
