import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWorkspaceRoles1791000000000 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "workspace_roles" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "name" character varying(80) NOT NULL,
        "description" text NOT NULL DEFAULT '',
        "access" jsonb NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_workspace_roles" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_workspace_role_org_id"
      ON "workspace_roles" ("organization_id", "id")
    `);

    await queryRunner.query(`
      CREATE UNIQUE INDEX IF NOT EXISTS "uq_workspace_role_org_name"
      ON "workspace_roles" ("organization_id", LOWER("name"))
    `);

    await queryRunner.query(`
      ALTER TABLE "organizations_users"
      ADD COLUMN IF NOT EXISTS "custom_role_id" integer
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_organizations_users_custom_role_id"
      ON "organizations_users" ("custom_role_id")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX IF EXISTS "idx_organizations_users_custom_role_id"`);
    await queryRunner.query(`ALTER TABLE "organizations_users" DROP COLUMN IF EXISTS "custom_role_id"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_workspace_role_org_name"`);
    await queryRunner.query(`DROP INDEX IF EXISTS "uq_workspace_role_org_id"`);
    await queryRunner.query(`DROP TABLE IF EXISTS "workspace_roles"`);
  }
}
