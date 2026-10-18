import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAgentEngineAndEvidenceLedger1790990000000
  implements MigrationInterface
{
  name = 'CreateAgentEngineAndEvidenceLedger1790990000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. contact_facts
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contact_facts" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "lead_id" integer,
        "contact_id" integer,
        "company_id" integer,
        "field" character varying(64) NOT NULL,
        "value" text NOT NULL,
        "source" character varying(128) NOT NULL,
        "source_url" text,
        "evidence_tier" character varying(20) NOT NULL DEFAULT 'moderate',
        "status" character varying(20) NOT NULL DEFAULT 'pending',
        "decided_by_user_id" integer,
        "decided_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "pk_contact_facts" PRIMARY KEY ("id")
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_contact_facts_org_lead" ON "contact_facts" ("organization_id", "lead_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_contact_facts_org_contact" ON "contact_facts" ("organization_id", "contact_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_contact_facts_status" ON "contact_facts" ("organization_id", "status");`,
    );

    // 2. contact_briefs
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "contact_briefs" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "lead_id" integer,
        "contact_id" integer,
        "deal_id" integer,
        "summary" text NOT NULL,
        "company_overview" text,
        "talking_points" jsonb NOT NULL DEFAULT '[]',
        "pain_points" jsonb NOT NULL DEFAULT '[]',
        "recent_interactions" text,
        "recommended_action" text,
        "generated_by_model" character varying(64) NOT NULL DEFAULT 'agent-core',
        CONSTRAINT "pk_contact_briefs" PRIMARY KEY ("id")
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_contact_briefs_org_lead" ON "contact_briefs" ("organization_id", "lead_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_contact_briefs_org_contact" ON "contact_briefs" ("organization_id", "contact_id");`,
    );

    // 3. agent_tasks
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "agent_tasks" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "lead_id" integer,
        "contact_id" integer,
        "deal_id" integer,
        "kind" character varying(32) NOT NULL DEFAULT 'research',
        "lane" character varying(16) NOT NULL DEFAULT 'research',
        "priority" integer NOT NULL DEFAULT 100,
        "status" character varying(20) NOT NULL DEFAULT 'pending',
        "lease_expires_at" TIMESTAMP WITH TIME ZONE,
        "attempts" integer NOT NULL DEFAULT 0,
        "max_attempts" integer NOT NULL DEFAULT 3,
        "due_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
        "last_error" text,
        "payload" jsonb,
        "result" jsonb,
        "finished_at" TIMESTAMP WITH TIME ZONE,
        CONSTRAINT "pk_agent_tasks" PRIMARY KEY ("id")
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_agent_tasks_claim" ON "agent_tasks" ("status", "due_at", "priority");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_agent_tasks_org" ON "agent_tasks" ("organization_id", "status");`,
    );

    // 4. agent_conversations
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "agent_conversations" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "lead_id" integer,
        "contact_id" integer,
        "deal_id" integer,
        "user_id" integer,
        "role" character varying(20) NOT NULL DEFAULT 'user',
        "content" text NOT NULL,
        "clarification_options" jsonb,
        "metadata" jsonb,
        CONSTRAINT "pk_agent_conversations" PRIMARY KEY ("id")
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_agent_conv_org_lead" ON "agent_conversations" ("organization_id", "lead_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_agent_conv_org_contact" ON "agent_conversations" ("organization_id", "contact_id");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "agent_conversations";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "agent_tasks";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "contact_briefs";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "contact_facts";`);
  }
}
