import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateWebJourneyTracking1790992000000 implements MigrationInterface {
  name = 'CreateWebJourneyTracking1790992000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Web Tracking Configs (tenant-level settings, retention, allowed origins)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "web_tracking_configs" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "is_enabled" boolean NOT NULL DEFAULT true,
        "allowed_origins" jsonb NOT NULL DEFAULT '[]',
        "retention_days" integer NOT NULL DEFAULT 90,
        "rate_limit_per_minute" integer NOT NULL DEFAULT 600,
        "honor_dnt" boolean NOT NULL DEFAULT true,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_web_tracking_configs" PRIMARY KEY ("id"),
        CONSTRAINT "uq_web_tracking_configs_org" UNIQUE ("organization_id"),
        CONSTRAINT "fk_web_tracking_configs_org" FOREIGN KEY ("organization_id")
          REFERENCES "organizations"("id") ON DELETE CASCADE
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_web_tracking_configs_org" ON "web_tracking_configs" ("organization_id");`,
    );
    await queryRunner.query(`
      ALTER TABLE "web_tracking_configs" ADD COLUMN IF NOT EXISTS "created_by" integer;
      ALTER TABLE "web_tracking_configs" ADD COLUMN IF NOT EXISTS "updated_by" integer;
    `);

    // 2. Web Visitors (first-party visitor identity, first & last touch, lead linkage)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "web_visitors" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "visitor_id" character varying(64) NOT NULL,
        "lead_id" integer,
        "first_seen_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "last_seen_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "first_touch" jsonb,
        "last_touch" jsonb,
        "metadata" jsonb,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_web_visitors" PRIMARY KEY ("id"),
        CONSTRAINT "uq_web_visitors_org_visitor" UNIQUE ("organization_id", "visitor_id"),
        CONSTRAINT "fk_web_visitors_org" FOREIGN KEY ("organization_id")
          REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_web_visitors_lead" FOREIGN KEY ("lead_id")
          REFERENCES "leads"("id") ON DELETE SET NULL
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_web_visitors_lead_id" ON "web_visitors" ("lead_id");`,
    );
    await queryRunner.query(`
      ALTER TABLE "web_visitors" ADD COLUMN IF NOT EXISTS "created_by" integer;
      ALTER TABLE "web_visitors" ADD COLUMN IF NOT EXISTS "updated_by" integer;
    `);

    // 3. Web Events (page views, dwell times, form submission events, UTM tags)
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "web_events" (
        "id" SERIAL NOT NULL,
        "organization_id" integer NOT NULL,
        "visitor_id" character varying(64) NOT NULL,
        "session_id" character varying(64),
        "lead_id" integer,
        "event_type" character varying(32) NOT NULL DEFAULT 'page_view',
        "url" character varying(1024),
        "path" character varying(512) NOT NULL,
        "title" character varying(256),
        "referrer" character varying(512),
        "utm_source" character varying(128),
        "utm_medium" character varying(128),
        "utm_campaign" character varying(128),
        "utm_term" character varying(128),
        "utm_content" character varying(128),
        "dwell_time_ms" integer NOT NULL DEFAULT 0,
        "metadata" jsonb,
        "occurred_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
        CONSTRAINT "pk_web_events" PRIMARY KEY ("id"),
        CONSTRAINT "fk_web_events_org" FOREIGN KEY ("organization_id")
          REFERENCES "organizations"("id") ON DELETE CASCADE,
        CONSTRAINT "fk_web_events_lead" FOREIGN KEY ("lead_id")
          REFERENCES "leads"("id") ON DELETE SET NULL
      );
    `);
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_web_events_org_visitor" ON "web_events" ("organization_id", "visitor_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_web_events_org_lead" ON "web_events" ("organization_id", "lead_id");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_web_events_org_occurred" ON "web_events" ("organization_id", "occurred_at");`,
    );
    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_web_events_occurred_at" ON "web_events" ("occurred_at");`,
    );
    await queryRunner.query(`
      ALTER TABLE "web_events" ADD COLUMN IF NOT EXISTS "created_by" integer;
      ALTER TABLE "web_events" ADD COLUMN IF NOT EXISTS "updated_by" integer;
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "web_events";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "web_visitors";`);
    await queryRunner.query(`DROP TABLE IF EXISTS "web_tracking_configs";`);
  }
}
