import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateGoalsTable1790998000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."goals_goal_object_enum" AS ENUM('DEAL', 'DEAL_COUNT', 'LEAD', 'CONTACT', 'COMPANY', 'CALL_LOG');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."goals_cadence_enum" AS ENUM('WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE "public"."goals_status_enum" AS ENUM('ACTIVE', 'PAUSED', 'ARCHIVED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;
    `);

    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "goals" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "name" character varying(180) NOT NULL,
        "goal_object" "public"."goals_goal_object_enum" NOT NULL DEFAULT 'DEAL',
        "target_amount" numeric(19,2) NOT NULL,
        "cadence" "public"."goals_cadence_enum" NOT NULL DEFAULT 'MONTHLY',
        "status" "public"."goals_status_enum" NOT NULL DEFAULT 'ACTIVE',
        "currency" character varying(3),
        "organization_id" integer NOT NULL,
        "owner_id" integer,
        "pipeline_id" integer,
        CONSTRAINT "PK_goals" PRIMARY KEY ("id"),
        CONSTRAINT "FK_goals_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_goals_owner" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_goals_pipeline" FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE SET NULL
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_goals_organization_id"
      ON "goals" ("organization_id")
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_goals_organization_id_status"
      ON "goals" ("organization_id", "status")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_goals_organization_id_status"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_goals_organization_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "goals"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."goals_status_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."goals_cadence_enum"`);
    await queryRunner.query(`DROP TYPE IF EXISTS "public"."goals_goal_object_enum"`);
  }
}
