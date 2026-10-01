import { MigrationInterface, QueryRunner } from 'typeorm';

export class RecordTagOrganizationForeignKey1790890246000 implements MigrationInterface {
  name = 'RecordTagOrganizationForeignKey1790890246000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "record_tags" ADD CONSTRAINT "FK_record_tags_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE`,
    );
  }

  public down(): Promise<void> {
    return Promise.reject(
      new Error(
        'This migration is additive and cannot be reverted without removing customer data.',
      ),
    );
  }
}
