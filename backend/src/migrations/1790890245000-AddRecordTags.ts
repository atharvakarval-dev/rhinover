import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRecordTags1790890245000 implements MigrationInterface {
  name = 'AddRecordTags1790890245000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "record_tags" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "object_type" character varying(30) NOT NULL, "record_id" integer NOT NULL, "tag" character varying(50) NOT NULL, CONSTRAINT "PK_record_tags" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_record_tags_org_record_tag" ON "record_tags" ("organization_id", "object_type", "record_id", "tag")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_record_tags_org_tag" ON "record_tags" ("organization_id", "tag")`,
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
