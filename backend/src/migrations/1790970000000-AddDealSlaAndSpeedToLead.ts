import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDealSlaAndSpeedToLead1790970000000 implements MigrationInterface {
  name = 'AddDealSlaAndSpeedToLead1790970000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "sla_policy_id" integer;`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "sla_status" character varying(20) NOT NULL DEFAULT 'NOT_APPLICABLE';`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "sla_due_at" TIMESTAMP WITH TIME ZONE;`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "first_response_at" TIMESTAMP WITH TIME ZONE;`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "sla_breached_at" TIMESTAMP WITH TIME ZONE;`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "source" character varying(64);`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_deals_org_sla_status" ON "deals" ("organization_id", "sla_status");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX IF EXISTS "idx_deals_org_sla_status";`,
    );
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "source";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "sla_breached_at";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "first_response_at";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "sla_due_at";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "sla_status";`);
    await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN IF EXISTS "sla_policy_id";`);
  }
}
