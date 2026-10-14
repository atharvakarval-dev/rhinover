import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTelephonyAndTwilio1790930000000 implements MigrationInterface {
  name = 'CreateTelephonyAndTwilio1790930000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Create crm_twilio_settings table
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_twilio_settings" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "account_sid" character varying(64),
        "auth_token" character varying(255),
        "api_key" character varying(64),
        "api_secret" character varying(255),
        "twiml_app_sid" character varying(64),
        "default_caller_id" character varying(32),
        "record_calls" boolean NOT NULL DEFAULT true,
        "enabled" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_crm_twilio_settings" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_crm_twilio_settings_org" UNIQUE ("organization_id"),
        CONSTRAINT "FK_crm_twilio_settings_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )`,
    );

    // 2. Add call_sid and direction to call_logs table
    await queryRunner.query(
      `ALTER TABLE "call_logs"
        ADD COLUMN IF NOT EXISTS "call_sid" character varying(64),
        ADD COLUMN IF NOT EXISTS "direction" character varying(20) DEFAULT 'outbound',
        ADD COLUMN IF NOT EXISTS "recording_duration" integer`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_call_logs_call_sid" ON "call_logs" ("call_sid")`,
    );

    // 3. Create crm_user_telephony table for agent number assignments and client identities
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_user_telephony" (
        "id" SERIAL NOT NULL,
        "user_id" integer NOT NULL,
        "organization_id" integer NOT NULL,
        "assigned_number" character varying(32),
        "client_identity" character varying(100) NOT NULL,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "PK_crm_user_telephony" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_crm_user_telephony_user" UNIQUE ("user_id"),
        CONSTRAINT "FK_crm_user_telephony_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_crm_user_telephony_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_user_telephony"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_call_logs_call_sid"`);
    await queryRunner.query(
      `ALTER TABLE "call_logs"
        DROP COLUMN IF EXISTS "recording_duration",
        DROP COLUMN IF EXISTS "direction",
        DROP COLUMN IF EXISTS "call_sid"`,
    );
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_twilio_settings"`);
  }
}
