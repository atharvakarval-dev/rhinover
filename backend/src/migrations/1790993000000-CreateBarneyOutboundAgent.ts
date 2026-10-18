import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateBarneyOutboundAgent1790993000000 implements MigrationInterface {
  name = 'CreateBarneyOutboundAgent1790993000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Outbound Campaigns
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "outbound_campaigns" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "name" character varying(255) NOT NULL,
        "target_audience" text NOT NULL,
        "value_proposition" text NOT NULL,
        "status" character varying(20) NOT NULL DEFAULT 'draft',
        "require_approval" boolean NOT NULL DEFAULT true,
        "max_daily_sends" integer NOT NULL DEFAULT 30,
        "daily_sent_count" integer NOT NULL DEFAULT 0,
        "last_sent_at" TIMESTAMP WITH TIME ZONE,
        "total_prospects" integer NOT NULL DEFAULT 0,
        "total_sent" integer NOT NULL DEFAULT 0,
        "total_replied" integer NOT NULL DEFAULT 0,
        "total_interested" integer NOT NULL DEFAULT 0,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_outbound_campaigns" PRIMARY KEY ("id"),
        CONSTRAINT "fk_outbound_campaigns_org" FOREIGN KEY ("organization_id")
          REFERENCES "organizations"("id") ON DELETE CASCADE
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_outbound_campaigns_org" ON "outbound_campaigns" ("organization_id", "status");`,
    );

    // 2. Outbound Prospects
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "outbound_prospects" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "campaign_id" integer NOT NULL,
        "company_name" character varying(255) NOT NULL,
        "website" character varying(512),
        "contact_name" character varying(255) NOT NULL,
        "email" character varying(255) NOT NULL,
        "phone" character varying(64),
        "job_title" character varying(128),
        "city" character varying(128),
        "status" character varying(32) NOT NULL DEFAULT 'discovered',
        "profile_signals" jsonb,
        "lead_id" integer,
        "deal_id" integer,
        "last_emailed_at" TIMESTAMP WITH TIME ZONE,
        "last_replied_at" TIMESTAMP WITH TIME ZONE,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_outbound_prospects" PRIMARY KEY ("id"),
        CONSTRAINT "fk_outbound_prospects_org" FOREIGN KEY ("organization_id")
          REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_outbound_prospects_campaign" FOREIGN KEY ("campaign_id")
          REFERENCES "outbound_campaigns"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_outbound_prospects_lead" FOREIGN KEY ("lead_id")
          REFERENCES "leads"("id") ON DELETE SET NULL,
        CONSTRAINT "fk_outbound_prospects_deal" FOREIGN KEY ("deal_id")
          REFERENCES "deals"("id") ON DELETE SET NULL
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_outbound_prospects_campaign" ON "outbound_prospects" ("campaign_id", "status");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_outbound_prospects_org" ON "outbound_prospects" ("organization_id", "email");`,
    );

    // 3. Outbound Email Drafts
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "outbound_email_drafts" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "campaign_id" integer NOT NULL,
        "prospect_id" integer NOT NULL,
        "step_number" integer NOT NULL DEFAULT 1,
        "subject" character varying(512) NOT NULL,
        "body" text NOT NULL,
        "framework" character varying(64) NOT NULL DEFAULT 'AIDA',
        "status" character varying(32) NOT NULL DEFAULT 'pending_approval',
        "scheduled_for" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "sent_at" TIMESTAMP WITH TIME ZONE,
        "error_message" text,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_outbound_email_drafts" PRIMARY KEY ("id"),
        CONSTRAINT "fk_outbound_drafts_org" FOREIGN KEY ("organization_id")
          REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_outbound_drafts_campaign" FOREIGN KEY ("campaign_id")
          REFERENCES "outbound_campaigns"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_outbound_drafts_prospect" FOREIGN KEY ("prospect_id")
          REFERENCES "outbound_prospects"("id") ON DELETE CASCADE
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_outbound_drafts_org_status" ON "outbound_email_drafts" ("organization_id", "status");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_outbound_drafts_prospect" ON "outbound_email_drafts" ("prospect_id", "step_number");`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "outbound_email_drafts";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "outbound_prospects";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "outbound_campaigns";`);
  }
}
