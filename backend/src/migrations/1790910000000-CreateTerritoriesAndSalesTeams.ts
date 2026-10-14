import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateTerritoriesAndSalesTeams1790910000000
  implements MigrationInterface
{
  name = 'CreateTerritoriesAndSalesTeams1790910000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Territories Table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "territories" (
        "id" SERIAL PRIMARY KEY,
        "organization_id" integer NOT NULL,
        "name" character varying(255) NOT NULL,
        "description" text,
        "countries" jsonb NOT NULL DEFAULT '[]',
        "postal_codes" jsonb NOT NULL DEFAULT '[]',
        "industries" jsonb NOT NULL DEFAULT '[]',
        "manager_id" integer,
        "member_ids" jsonb NOT NULL DEFAULT '[]',
        "routing_strategy" character varying(50) NOT NULL DEFAULT 'ROUND_ROBIN',
        "last_assigned_index" integer NOT NULL DEFAULT 0,
        "is_active" boolean NOT NULL DEFAULT true,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_territories_org_id" ON "territories" ("organization_id");
      CREATE INDEX IF NOT EXISTS "idx_territories_org_active" ON "territories" ("organization_id", "is_active");
    `);

    // 2. Sales Teams Table
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "sales_teams" (
        "id" SERIAL PRIMARY KEY,
        "organization_id" integer NOT NULL,
        "name" character varying(255) NOT NULL,
        "description" text,
        "parent_team_id" integer,
        "leader_id" integer,
        "member_ids" jsonb NOT NULL DEFAULT '[]',
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_sales_teams_org_id" ON "sales_teams" ("organization_id");
      CREATE INDEX IF NOT EXISTS "idx_sales_teams_parent_id" ON "sales_teams" ("parent_team_id");
    `);

    // 3. Leads country and city columns
    await queryRunner.query(`
      ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "country" character varying(255);
      ALTER TABLE "leads" ADD COLUMN IF NOT EXISTS "city" character varying(255);
    `);

    // 4. Custom Property Lead Values (Phase 1 DB schema support)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "custom_property_lead_values" (
        "id" SERIAL PRIMARY KEY,
        "organization_id" integer NOT NULL,
        "object_type" character varying(32) NOT NULL,
        "record_id" integer NOT NULL,
        "property_id" integer NOT NULL,
        "value" jsonb,
        "value_text" text,
        "value_number" numeric(20, 6),
        "value_date" date,
        "value_datetime" timestamptz,
        "value_boolean" boolean,
        "value_json" jsonb,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_custom_property_lead_value_record_property"
      ON "custom_property_lead_values" ("organization_id", "record_id", "property_id");
    `);

    await queryRunner.query(`
      ALTER TABLE "custom_property_value_history" ADD COLUMN IF NOT EXISTS "lead_id" integer;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "custom_property_value_history" DROP COLUMN IF EXISTS "lead_id";
      DROP TABLE IF EXISTS "custom_property_lead_values";
      ALTER TABLE "leads" DROP COLUMN IF EXISTS "city";
      ALTER TABLE "leads" DROP COLUMN IF EXISTS "country";
      DROP TABLE IF EXISTS "sales_teams";
      DROP TABLE IF EXISTS "territories";
    `);
  }
}
