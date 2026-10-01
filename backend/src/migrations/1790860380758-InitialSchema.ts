import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1790860380758 implements MigrationInterface {
  name = 'InitialSchema1790860380758';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."record_associations_record_type_enum" AS ENUM ('contact', 'company', 'deal');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."record_associations_associated_type_enum" AS ENUM ('contact', 'company', 'deal');
      EXCEPTION WHEN duplicate_object THEN NULL;
      END $$;
    `);
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "record_associations" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "record_type" "public"."record_associations_record_type_enum" NOT NULL, "record_id" integer NOT NULL, "associated_type" "public"."record_associations_associated_type_enum" NOT NULL, "associated_id" integer NOT NULL, "metadata" jsonb, CONSTRAINT "uq_record_associations_org_pair" UNIQUE ("organization_id", "record_type", "record_id", "associated_type", "associated_id"), CONSTRAINT "PK_1270b01db7591e4dd8f47685e6b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_record_associations_target" ON "record_associations" ("organization_id", "associated_type", "associated_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_record_associations_source" ON "record_associations" ("organization_id", "record_type", "record_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE IF EXISTS "contacts" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE IF EXISTS "companies" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE IF EXISTS "deals" ADD COLUMN IF NOT EXISTS "deleted_at" TIMESTAMP`,
    );
    await queryRunner.query(
      `DO $$ BEGIN IF to_regclass('public.organizations') IS NOT NULL AND NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'fk_record_associations_organization') THEN ALTER TABLE "record_associations" ADD CONSTRAINT "fk_record_associations_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION; END IF; END $$;`,
    );
  }

  public down(): Promise<void> {
    throw new Error(
      'This migration is irreversible; CRM schema and data are not dropped.',
    );
  }
}
