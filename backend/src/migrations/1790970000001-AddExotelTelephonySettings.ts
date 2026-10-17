import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddExotelTelephonySettings1790970000001 implements MigrationInterface {
  name = 'AddExotelTelephonySettings1790970000001';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "crm_exotel_settings" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "account_sid" character varying(64),
        "api_key" character varying(64),
        "api_token" character varying(255),
        "subdomain" character varying(128) NOT NULL DEFAULT 'api.exotel.com',
        "caller_id" character varying(32),
        "record_calls" boolean NOT NULL DEFAULT true,
        "webhook_verify_token" character varying(128),
        "enabled" boolean NOT NULL DEFAULT false,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_crm_exotel_settings_org" UNIQUE ("organization_id"),
        CONSTRAINT "PK_crm_exotel_settings" PRIMARY KEY ("id"),
        CONSTRAINT "FK_crm_exotel_settings_org" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      );`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_exotel_settings_org_id" ON "crm_exotel_settings" ("organization_id");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_exotel_settings";`);
  }
}
