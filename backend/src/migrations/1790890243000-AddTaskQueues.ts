import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddTaskQueues1790890243000 implements MigrationInterface {
  name = 'AddTaskQueues1790890243000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "task_queues" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "name" character varying(80) NOT NULL, CONSTRAINT "PK_task_queues" PRIMARY KEY ("id"), CONSTRAINT "FK_task_queues_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE, CONSTRAINT "FK_task_queues_user" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_queues_org_created_by" ON "task_queues" ("organization_id", "created_by")`,
    );
    await queryRunner.query(
      `CREATE TABLE "task_queue_items" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "queue_id" integer NOT NULL, "task_id" integer NOT NULL, "position" integer NOT NULL, CONSTRAINT "PK_task_queue_items" PRIMARY KEY ("id"), CONSTRAINT "uq_task_queue_items_queue_task" UNIQUE ("queue_id", "task_id"), CONSTRAINT "FK_task_queue_items_queue" FOREIGN KEY ("queue_id") REFERENCES "task_queues"("id") ON DELETE CASCADE, CONSTRAINT "FK_task_queue_items_task" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE)`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_queue_items_org_queue_position" ON "task_queue_items" ("organization_id", "queue_id", "position")`,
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
