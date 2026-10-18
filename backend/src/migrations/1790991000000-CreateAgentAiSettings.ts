import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateAgentAiSettings1790991000000 implements MigrationInterface {
  name = 'CreateAgentAiSettings1790991000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "crm_agent_ai_settings" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "provider" character varying(32) NOT NULL DEFAULT 'openai',
        "api_key" text,
        "model" character varying(64) NOT NULL DEFAULT 'gpt-4o-mini',
        "base_url" text,
        "enabled" boolean NOT NULL DEFAULT true,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_crm_agent_ai_settings" PRIMARY KEY ("id"),
        CONSTRAINT "uq_crm_agent_ai_settings_org" UNIQUE ("organization_id"),
        CONSTRAINT "fk_crm_agent_ai_settings_org" FOREIGN KEY ("organization_id")
          REFERENCES "organizations"("id") ON DELETE CASCADE
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_agent_ai_settings_org" ON "crm_agent_ai_settings" ("organization_id");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "crm_agent_ai_settings";`);
  }
}
