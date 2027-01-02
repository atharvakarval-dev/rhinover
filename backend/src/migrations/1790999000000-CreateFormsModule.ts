import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateFormsModule1790999000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."forms_status_enum" AS ENUM('DRAFT', 'PUBLISHED', 'ARCHIVED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."forms_logo_placement_enum" AS ENUM('AUTO', 'INLINE_LEFT', 'CENTERED_TOP', 'STACKED_LEFT', 'SPLIT_HEADER');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."form_fields_type_enum" AS ENUM('SHORT_TEXT', 'LONG_TEXT', 'EMAIL', 'PHONE', 'NUMBER', 'DATE', 'DROPDOWN');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "forms" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "title" character varying(180) NOT NULL,
        "description" text,
        "slug" character varying(120) NOT NULL,
        "status" "public"."forms_status_enum" NOT NULL DEFAULT 'DRAFT',
        "brand_color" character varying(20) NOT NULL DEFAULT '#032125',
        "brand_foreground_color" character varying(20) NOT NULL DEFAULT '#ffffff',
        "background_color" character varying(20) NOT NULL DEFAULT '#ffffff',
        "logo_url" text,
        "logo_placement" "public"."forms_logo_placement_enum" NOT NULL DEFAULT 'AUTO',
        "logo_meta" jsonb,
        "create_lead_on_submit" boolean NOT NULL DEFAULT true,
        "submission_count" integer NOT NULL DEFAULT 0,
        "organization_id" integer NOT NULL,
        CONSTRAINT "PK_forms" PRIMARY KEY ("id"),
        CONSTRAINT "UQ_forms_slug" UNIQUE ("slug"),
        CONSTRAINT "FK_forms_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_forms_organization_id"
      ON "forms" ("organization_id")
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_forms_slug"
      ON "forms" ("slug")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_forms_organization_id_status"
      ON "forms" ("organization_id", "status")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "form_fields" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "form_id" integer NOT NULL,
        "type" "public"."form_fields_type_enum" NOT NULL DEFAULT 'SHORT_TEXT',
        "label" character varying(180) NOT NULL,
        "placeholder" character varying(240),
        "required" boolean NOT NULL DEFAULT false,
        "options" jsonb,
        "sequence_no" integer NOT NULL DEFAULT 0,
        CONSTRAINT "PK_form_fields" PRIMARY KEY ("id"),
        CONSTRAINT "FK_form_fields_form" FOREIGN KEY ("form_id") REFERENCES "forms"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_form_fields_form_id"
      ON "form_fields" ("form_id")
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "form_submissions" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "form_id" integer NOT NULL,
        "organization_id" integer NOT NULL,
        "data" jsonb NOT NULL,
        "lead_id" integer,
        "source_ip" character varying(64),
        "user_agent" text,
        CONSTRAINT "PK_form_submissions" PRIMARY KEY ("id"),
        CONSTRAINT "FK_form_submissions_form" FOREIGN KEY ("form_id") REFERENCES "forms"("id") ON DELETE CASCADE
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_form_submissions_form_id"
      ON "form_submissions" ("form_id")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_form_submissions_organization_id"
      ON "form_submissions" ("organization_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_form_submissions_organization_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_form_submissions_form_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "form_submissions"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_form_fields_form_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "form_fields"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_forms_organization_id_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_forms_slug"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_forms_organization_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "forms"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."form_fields_type_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."forms_logo_placement_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."forms_status_enum"`);
  }
}
