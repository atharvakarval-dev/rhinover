import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddActivityTimelineNoteFields1790890242353 implements MigrationInterface {
  name = 'AddActivityTimelineNoteFields1790890242353';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "notes" ADD "is_pinned" boolean NOT NULL DEFAULT false`,
    );
    await queryRunner.query(
      `ALTER TABLE "notes" ADD "tags" text array NOT NULL DEFAULT '{}'`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notes_org_pinned_created" ON "notes" ("organization_id", "is_pinned", "created_at")`,
    );
    await queryRunner.query(
      `CREATE TABLE "note_mentions" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "note_id" integer NOT NULL, "user_id" integer NOT NULL, CONSTRAINT "PK_note_mentions" PRIMARY KEY ("id"), CONSTRAINT "uq_note_mentions_org_note_user" UNIQUE ("organization_id", "note_id", "user_id"), CONSTRAINT "FK_note_mentions_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE, CONSTRAINT "FK_note_mentions_note" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE, CONSTRAINT "FK_note_mentions_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_note_mentions_org_user" ON "note_mentions" ("organization_id", "user_id")`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD "recurrence_rule" character varying(16)`,
    );
    await queryRunner.query(`ALTER TABLE "tasks" ADD "recurrence_until" date`);
    await queryRunner.query(
      `CREATE INDEX "idx_tasks_organization_id_recurrence_rule" ON "tasks" ("organization_id", "recurrence_rule")`,
    );
    await queryRunner.query(
      `CREATE TABLE "activity_follows" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "user_id" integer NOT NULL, "trackable_type" character varying(32) NOT NULL, "trackable_id" integer NOT NULL, CONSTRAINT "PK_activity_follows" PRIMARY KEY ("id"), CONSTRAINT "uq_activity_follows_org_user_record" UNIQUE ("organization_id", "user_id", "trackable_type", "trackable_id"), CONSTRAINT "FK_activity_follows_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE, CONSTRAINT "FK_activity_follows_user" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_activity_follows_org_record" ON "activity_follows" ("organization_id", "trackable_type", "trackable_id")`,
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
