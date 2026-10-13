import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSavedViewTypeAndStandardFlag1790890253000
  implements MigrationInterface
{
  name = 'AddSavedViewTypeAndStandardFlag1790890253000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "saved_views" ADD COLUMN IF NOT EXISTS "view_type" character varying(20) NOT NULL DEFAULT 'list'`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_views" ADD COLUMN IF NOT EXISTS "is_standard" boolean NOT NULL DEFAULT false`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "saved_views" DROP COLUMN IF EXISTS "is_standard"`,
    );
    await queryRunner.query(
      `ALTER TABLE "saved_views" DROP COLUMN IF EXISTS "view_type"`,
    );
  }
}
