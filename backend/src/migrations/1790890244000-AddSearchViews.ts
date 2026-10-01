import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSearchViews1790890244000 implements MigrationInterface {
  name = 'AddSearchViews1790890244000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "saved_views" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "name" character varying(100) NOT NULL, "object_type" character varying(30) NOT NULL, "filters" jsonb NOT NULL DEFAULT '{}'::jsonb, "columns" jsonb NOT NULL DEFAULT '[]'::jsonb, "sort" jsonb NOT NULL DEFAULT '[]'::jsonb, "visibility" character varying(20) NOT NULL DEFAULT 'private', "is_default" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_saved_views" PRIMARY KEY ("id"), CONSTRAINT "FK_saved_views_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE, CONSTRAINT "FK_saved_views_user" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_saved_views_org_owner" ON "saved_views" ("organization_id", "created_by")`,
    );
    await queryRunner.query(
      `CREATE TABLE "recently_viewed_records" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "user_id" integer NOT NULL, "object_type" character varying(30) NOT NULL, "record_id" integer NOT NULL, "accessed_at" TIMESTAMP NOT NULL, CONSTRAINT "PK_recently_viewed_records" PRIMARY KEY ("id"), CONSTRAINT "FK_recent_views_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE, CONSTRAINT "FK_recent_views_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_recent_record_user" ON "recently_viewed_records" ("organization_id", "user_id", "object_type", "record_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_recent_user_accessed" ON "recently_viewed_records" ("organization_id", "user_id", "accessed_at")`,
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
