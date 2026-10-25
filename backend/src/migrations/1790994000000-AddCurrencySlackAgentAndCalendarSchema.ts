import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCurrencySlackAgentAndCalendarSchema1790994000000 implements MigrationInterface {
  name = 'AddCurrencySlackAgentAndCalendarSchema1790994000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    // 1. Deals table currency columns
    await queryRunner.query(`
      ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "base_amount" NUMERIC(24, 4) NULL;
      ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "base_currency" VARCHAR(3) NULL;
      ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "fx_rate" NUMERIC(18, 8) NULL;
      ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "fx_rate_at" TIMESTAMP NULL;
    `);

    // 2. Organizations table currency columns
    await queryRunner.query(`
      ALTER TABLE "organizations" ADD COLUMN IF NOT EXISTS "reporting_currency" VARCHAR(3) NOT NULL DEFAULT 'USD';
      ALTER TABLE "organizations" ADD COLUMN IF NOT EXISTS "rates_refreshed_at" TIMESTAMP NULL;
    `);

    // 3. Exchange rates
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE exchange_rates_source_enum AS ENUM ('FETCHED', 'MANUAL');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "exchange_rates" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "base_currency" VARCHAR(3) NOT NULL,
        "quote_currency" VARCHAR(3) NOT NULL,
        "rate" NUMERIC(20, 10) NOT NULL,
        "as_of" TIMESTAMP NOT NULL,
        "source" exchange_rates_source_enum NOT NULL DEFAULT 'FETCHED',
        "provider" VARCHAR(100) NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_exchange_rates_base_quote_source" ON "exchange_rates"("base_currency", "quote_currency", "source");
      CREATE INDEX IF NOT EXISTS "idx_exchange_rates_base_quote" ON "exchange_rates"("base_currency", "quote_currency");
    `);

    // 4. Slack installations & channels
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "slack_installations" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "organization_id" INTEGER NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
        "team_id" VARCHAR(255) NOT NULL,
        "team_name" VARCHAR(255) NOT NULL,
        "bot_user_id" VARCHAR(255) NULL,
        "bot_access_token" TEXT NOT NULL,
        "user_access_token" TEXT NULL,
        "scope" VARCHAR(500) NOT NULL DEFAULT '',
        "incoming_webhook_url" TEXT NULL,
        "default_channel_id" VARCHAR(255) NULL,
        "default_channel_name" VARCHAR(255) NULL,
        "notifications_enabled" BOOLEAN NOT NULL DEFAULT true,
        "notify_on_deal_won" BOOLEAN NOT NULL DEFAULT true,
        "notify_on_deal_lost" BOOLEAN NOT NULL DEFAULT false,
        "notify_on_lead_created" BOOLEAN NOT NULL DEFAULT true,
        "notify_on_meeting_scheduled" BOOLEAN NOT NULL DEFAULT true
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_slack_installations_organization_id" ON "slack_installations"("organization_id");
      CREATE INDEX IF NOT EXISTS "idx_slack_installations_team_id" ON "slack_installations"("team_id");

      CREATE TABLE IF NOT EXISTS "slack_channels" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "organization_id" INTEGER NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
        "channel_id" VARCHAR(255) NOT NULL,
        "name" VARCHAR(255) NOT NULL,
        "is_private" BOOLEAN NOT NULL DEFAULT false,
        "is_member" BOOLEAN NOT NULL DEFAULT false,
        "member_count" INTEGER NOT NULL DEFAULT 0
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_slack_channels_org_channel" ON "slack_channels"("organization_id", "channel_id");
    `);

    // 5. Agent builder tables
    await queryRunner.query(`
      DO $$ BEGIN
        CREATE TYPE agent_definitions_status_enum AS ENUM ('DRAFT', 'DEPLOYING', 'LIVE', 'PAUSED', 'ARCHIVED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "agent_definitions" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "deleted_at" TIMESTAMPTZ NULL,
        "organization_id" INTEGER NOT NULL REFERENCES "organizations"("id") ON DELETE CASCADE,
        "name" VARCHAR(255) NOT NULL,
        "description" TEXT NULL,
        "status" agent_definitions_status_enum NOT NULL DEFAULT 'DRAFT',
        "created_by_id" INTEGER NOT NULL REFERENCES "users"("id") ON DELETE CASCADE,
        "current_version_id" INTEGER NULL,
        "archived_at" TIMESTAMPTZ NULL
      );
      CREATE INDEX IF NOT EXISTS "idx_agent_definitions_org_status" ON "agent_definitions"("organization_id", "status");
      CREATE INDEX IF NOT EXISTS "idx_agent_definitions_created_by" ON "agent_definitions"("created_by_id");

      DO $$ BEGIN
        CREATE TYPE agent_versions_status_enum AS ENUM ('DRAFT', 'READY', 'DEPLOYED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "agent_versions" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "agent_id" INTEGER NOT NULL REFERENCES "agent_definitions"("id") ON DELETE CASCADE,
        "organization_id" INTEGER NOT NULL,
        "version_number" INTEGER NOT NULL,
        "status" agent_versions_status_enum NOT NULL DEFAULT 'DRAFT',
        "instructions" TEXT NOT NULL,
        "manifest" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "model_id" VARCHAR(255) NOT NULL DEFAULT 'gemini-2.0-flash',
        "sandbox_policy" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "created_by_id" INTEGER NULL REFERENCES "users"("id") ON DELETE SET NULL,
        "deployed_at" TIMESTAMPTZ NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_agent_versions_agent_number" ON "agent_versions"("agent_id", "version_number");

      DO $$ BEGIN
        CREATE TYPE agent_triggers_type_enum AS ENUM ('MANUAL', 'SCHEDULE', 'EVENT', 'WEBHOOK');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "agent_triggers" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "agent_id" INTEGER NOT NULL REFERENCES "agent_definitions"("id") ON DELETE CASCADE,
        "organization_id" INTEGER NOT NULL,
        "version_id" INTEGER NULL,
        "type" agent_triggers_type_enum NOT NULL DEFAULT 'MANUAL',
        "name" VARCHAR(255) NOT NULL,
        "config" JSONB NOT NULL DEFAULT '{}'::jsonb,
        "enabled" BOOLEAN NOT NULL DEFAULT false,
        "next_run_at" TIMESTAMPTZ NULL,
        "last_run_at" TIMESTAMPTZ NULL,
        "created_by_id" INTEGER NULL REFERENCES "users"("id") ON DELETE SET NULL
      );
      CREATE INDEX IF NOT EXISTS "idx_agent_triggers_agent_enabled" ON "agent_triggers"("agent_id", "enabled");

      DO $$ BEGIN
        CREATE TYPE agent_runs_status_enum AS ENUM ('QUEUED', 'RUNNING', 'WAITING_FOR_APPROVAL', 'SUCCEEDED', 'FAILED', 'CANCELLED');
      EXCEPTION
        WHEN duplicate_object THEN null;
      END $$;

      CREATE TABLE IF NOT EXISTS "agent_runs" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "agent_id" INTEGER NOT NULL REFERENCES "agent_definitions"("id") ON DELETE CASCADE,
        "organization_id" INTEGER NOT NULL,
        "version_id" INTEGER NULL REFERENCES "agent_versions"("id") ON DELETE SET NULL,
        "trigger_id" INTEGER NULL REFERENCES "agent_triggers"("id") ON DELETE SET NULL,
        "initiated_by_id" INTEGER NULL REFERENCES "users"("id") ON DELETE SET NULL,
        "trigger_type" agent_triggers_type_enum NOT NULL DEFAULT 'MANUAL',
        "status" agent_runs_status_enum NOT NULL DEFAULT 'QUEUED',
        "input" JSONB NULL,
        "result" JSONB NULL,
        "summary" TEXT NULL,
        "model_id" VARCHAR(255) NULL,
        "input_tokens" INTEGER NULL,
        "output_tokens" INTEGER NULL,
        "cost_usd" NUMERIC(12, 6) NULL,
        "error_code" VARCHAR(255) NULL,
        "error_message" TEXT NULL,
        "started_at" TIMESTAMPTZ NULL,
        "finished_at" TIMESTAMPTZ NULL
      );
      CREATE INDEX IF NOT EXISTS "idx_agent_runs_agent_created" ON "agent_runs"("agent_id", "created_at");
      CREATE INDEX IF NOT EXISTS "idx_agent_runs_status" ON "agent_runs"("status");

      CREATE TABLE IF NOT EXISTS "agent_run_events" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "run_id" INTEGER NOT NULL REFERENCES "agent_runs"("id") ON DELETE CASCADE,
        "sequence" INTEGER NOT NULL,
        "type" VARCHAR(255) NOT NULL,
        "data" JSONB NOT NULL,
        "emitted_at" TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_agent_run_events_run_sequence" ON "agent_run_events"("run_id", "sequence");
    `);

    // 6. Calendar events & attendees
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "calendar_events" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "organization_id" INTEGER NOT NULL,
        "ical_uid" VARCHAR(255) NOT NULL,
        "original_start_time" TIMESTAMP NOT NULL,
        "recurring_event_id" VARCHAR(255) NULL,
        "title" VARCHAR(255) NULL,
        "description" TEXT NULL,
        "location" VARCHAR(255) NULL,
        "conference_url" VARCHAR(500) NULL,
        "starts_at" TIMESTAMP NOT NULL,
        "ends_at" TIMESTAMP NOT NULL,
        "is_all_day" BOOLEAN NOT NULL DEFAULT false,
        "status" VARCHAR(50) NOT NULL DEFAULT 'confirmed',
        "organizer_email" VARCHAR(255) NULL,
        "provider" VARCHAR(50) NOT NULL DEFAULT 'manual',
        "company_id" INTEGER NULL REFERENCES "companies"("id") ON DELETE SET NULL,
        "contact_id" INTEGER NULL REFERENCES "contacts"("id") ON DELETE SET NULL,
        "deal_id" INTEGER NULL REFERENCES "deals"("id") ON DELETE SET NULL,
        "synced_by_user_id" INTEGER NULL REFERENCES "users"("id") ON DELETE SET NULL,
        "external_event_id" VARCHAR(255) NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_calendar_events_ical_start" ON "calendar_events"("ical_uid", "original_start_time");
      CREATE INDEX IF NOT EXISTS "idx_calendar_events_org_starts" ON "calendar_events"("organization_id", "starts_at");

      CREATE TABLE IF NOT EXISTS "calendar_attendees" (
        "id" SERIAL PRIMARY KEY,
        "created_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "updated_at" TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        "organization_id" INTEGER NOT NULL,
        "event_id" INTEGER NOT NULL REFERENCES "calendar_events"("id") ON DELETE CASCADE,
        "email" VARCHAR(255) NOT NULL,
        "name" VARCHAR(255) NULL,
        "response_status" VARCHAR(50) NULL,
        "is_organizer" BOOLEAN NOT NULL DEFAULT false,
        "contact_id" INTEGER NULL REFERENCES "contacts"("id") ON DELETE SET NULL
      );
      CREATE UNIQUE INDEX IF NOT EXISTS "idx_calendar_attendees_event_email" ON "calendar_attendees"("event_id", "email");
      CREATE INDEX IF NOT EXISTS "idx_calendar_attendees_contact_id" ON "calendar_attendees"("contact_id");
    `);
  }

  public async down(): Promise<void> {}
}
