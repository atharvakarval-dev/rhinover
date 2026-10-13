import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCallLogsTable1790890252000 implements MigrationInterface {
  name = 'CreateCallLogsTable1790890252000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "call_logs" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        "organization_id" integer NOT NULL,
        "owner_id" integer,
        "type" character varying NOT NULL DEFAULT 'Outgoing',
        "status" character varying NOT NULL DEFAULT 'Completed',
        "telephony_medium" character varying NOT NULL DEFAULT 'Manual',
        "from_number" character varying,
        "to_number" character varying,
        "caller_name" character varying,
        "receiver_name" character varying,
        "duration" integer NOT NULL DEFAULT 0,
        "start_time" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "end_time" TIMESTAMP WITH TIME ZONE,
        "recording_url" text,
        "notes" text,
        "lead_id" integer,
        "deal_id" integer,
        "contact_id" integer,
        "company_id" integer,
        CONSTRAINT "PK_call_logs" PRIMARY KEY ("id"),
        CONSTRAINT "FK_call_logs_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "FK_call_logs_owner" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_call_logs_lead" FOREIGN KEY ("lead_id") REFERENCES "leads"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_call_logs_deal" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_call_logs_contact" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE SET NULL,
        CONSTRAINT "FK_call_logs_company" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_call_logs_organization_id" ON "call_logs" ("organization_id")`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_call_logs_org_created_at" ON "call_logs" ("organization_id", "created_at")`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_call_logs_owner_id" ON "call_logs" ("owner_id")`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_call_logs_deal_id" ON "call_logs" ("deal_id")`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_call_logs_lead_id" ON "call_logs" ("lead_id")`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_call_logs_contact_id" ON "call_logs" ("contact_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "call_logs"`);
  }
}
