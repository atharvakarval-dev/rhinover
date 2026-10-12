import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateLeadsTable1790890250000 implements MigrationInterface {
  name = 'CreateLeadsTable1790890250000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "leads" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "first_name" character varying,
        "last_name" character varying,
        "lead_name" character varying NOT NULL,
        "email" character varying,
        "phone" character varying,
        "job_title" character varying,
        "company_name" character varying,
        "website" character varying,
        "industry" character varying,
        "territory" character varying,
        "source" character varying,
        "status" character varying NOT NULL DEFAULT 'NEW',
        "lead_score" integer NOT NULL DEFAULT 0,
        "lead_temperature" character varying NOT NULL DEFAULT 'WARM',
        "annual_revenue" character varying,
        "no_of_employees" character varying,
        "converted" boolean NOT NULL DEFAULT false,
        "converted_at" TIMESTAMP,
        "converted_deal_id" integer,
        "converted_contact_id" integer,
        "converted_company_id" integer,
        "lost_reason" character varying,
        "lost_notes" text,
        "organization_id" integer NOT NULL,
        "owner_id" integer,
        CONSTRAINT "PK_leads" PRIMARY KEY ("id")
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_leads_organization_id" ON "leads" ("organization_id")`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_leads_organization_id_status" ON "leads" ("organization_id", "status")`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_leads_owner_id" ON "leads" ("owner_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "leads"`);
  }
}
