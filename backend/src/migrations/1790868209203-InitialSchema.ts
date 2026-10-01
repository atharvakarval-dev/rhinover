import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialSchema1790868209203 implements MigrationInterface {
  name = 'InitialSchema1790868209203';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "user_otps" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "otp_code" character varying NOT NULL, "type" character varying NOT NULL, "expires_at" TIMESTAMP NOT NULL, "is_used" boolean NOT NULL DEFAULT false, "user_id" integer, CONSTRAINT "PK_058cf61bf2024c3a3c3bfc4e1b7" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE TABLE "stages" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "pipeline_id" integer NOT NULL, "sequence_no" integer NOT NULL, "probability" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_16efa0f8f5386328944769b9e6d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_stages_pipeline_id" ON "stages" ("pipeline_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "pipelines" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "organization_id" integer NOT NULL, CONSTRAINT "PK_e38ea171cdfad107c1f3db2c036" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_pipelines_organization_id" ON "pipelines" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "organizations" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "name" character varying NOT NULL, "phone_number" character varying, "website" character varying, "industry" character varying, "team_size" character varying, CONSTRAINT "PK_6b031fcd0863e3f6b44230163f9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_organizations_name" ON "organizations" ("name") `,
    );
    await queryRunner.query(
      `CREATE TABLE "organizations_users" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "user_id" integer NOT NULL, "role" character varying NOT NULL DEFAULT 'Member', "is_default" boolean NOT NULL DEFAULT false, CONSTRAINT "uq_organizations_users_organization_id_user_id" UNIQUE ("organization_id", "user_id"), CONSTRAINT "PK_0bcc12e111741c5556420676dc9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_organizations_users_user_id" ON "organizations_users" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_organizations_users_organization_id_user_id" ON "organizations_users" ("organization_id", "user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "users" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "email" character varying NOT NULL, "first_name" character varying NOT NULL, "last_name" character varying, "country_code" character varying NOT NULL DEFAULT '+91', "mobile_number" character varying, "password" character varying NOT NULL, "is_verified" boolean NOT NULL DEFAULT false, "is_active" boolean NOT NULL DEFAULT false, "calendly_pat" character varying, CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"), CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_users_email" ON "users" ("email") `,
    );
    await queryRunner.query(
      `CREATE TABLE "task_associations" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "task_id" integer NOT NULL, "trackable_id" integer NOT NULL, "trackable_type" character varying NOT NULL, CONSTRAINT "uq_task_associations_task_id_trackable_id_trackable_type" UNIQUE ("task_id", "trackable_id", "trackable_type"), CONSTRAINT "PK_2e4f46d1098d266662aa5c8ff22" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_associations_trackable_id_trackable_type" ON "task_associations" ("trackable_id", "trackable_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_task_associations_task_id" ON "task_associations" ("task_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "tasks" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "title" character varying NOT NULL, "type" character varying NOT NULL, "priority" character varying NOT NULL, "assigned_to" integer, "due_on" TIMESTAMP NOT NULL, "remind_at" TIMESTAMP, "note" text, "status" character varying NOT NULL DEFAULT 'Pending', "completed_by" integer, "completed_at" TIMESTAMP, CONSTRAINT "PK_8d12ff38fcc62aaba2cab748772" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tasks_status" ON "tasks" ("status") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tasks_remind_at" ON "tasks" ("remind_at") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_tasks_organization_id" ON "tasks" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "dns_records" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "domain_id" integer NOT NULL, "type" character varying NOT NULL, "name" character varying NOT NULL, "value" text NOT NULL, CONSTRAINT "PK_b9d97eeaf996c468b2468839c05" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_dns_records_domain_id" ON "dns_records" ("domain_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sender_domains" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "domain" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'Verification Pending', "service_provider" character varying NOT NULL DEFAULT 'AWS', CONSTRAINT "uq_sender_domains_organization_id_service_provider_domain" UNIQUE ("organization_id", "service_provider", "domain"), CONSTRAINT "PK_f8fc325a1288330ceea6de9f953" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sender_domains_organization_id" ON "sender_domains" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sender_emails" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "domain_id" integer NOT NULL, "email" character varying NOT NULL, "name" character varying NOT NULL, "status" character varying NOT NULL DEFAULT 'Verification Pending', CONSTRAINT "uq_sender_emails_organization_id_domain_id_email" UNIQUE ("organization_id", "domain_id", "email"), CONSTRAINT "PK_d466914a84a343144e7ba5342ac" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sender_emails_domain_id" ON "sender_emails" ("domain_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sender_emails_organization_id" ON "sender_emails" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "sdk_api_keys" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "api_key" character varying NOT NULL, "organization_id" integer NOT NULL, "pipeline_id" integer, "is_active" boolean NOT NULL DEFAULT true, CONSTRAINT "PK_4da80a607b43476bc5a612e65a5" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_sdk_api_keys_organization_id" ON "sdk_api_keys" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_sdk_api_keys_api_key" ON "sdk_api_keys" ("api_key") `,
    );
    await queryRunner.query(
      `CREATE TABLE "notifications" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "user_id" integer NOT NULL, "title" character varying(255) NOT NULL, "message" text, "type" character varying(64) NOT NULL, "is_read" boolean NOT NULL DEFAULT false, "meta" jsonb, CONSTRAINT "PK_6a72c3c0f683f6462415e653c3a" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notifications_user_id_is_read" ON "notifications" ("user_id", "is_read") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notifications_organization_id_user_id" ON "notifications" ("organization_id", "user_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "note_associations" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "note_id" integer NOT NULL, "trackable_id" integer NOT NULL, "trackable_type" character varying NOT NULL, CONSTRAINT "uq_note_associations_note_id_trackable_id_trackable_type" UNIQUE ("note_id", "trackable_id", "trackable_type"), CONSTRAINT "PK_ca49a0901a9fbe96d071156af36" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_note_associations_trackable_id_trackable_type" ON "note_associations" ("trackable_id", "trackable_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_note_associations_note_id" ON "note_associations" ("note_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "notes" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "note" text NOT NULL, CONSTRAINT "PK_af6206538ea96c4e77e9f400c3d" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_notes_organization_id" ON "notes" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "files" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "trackable_id" integer NOT NULL, "trackable_type" character varying NOT NULL, "context" character varying NOT NULL DEFAULT 'Attachment', "original_name" character varying NOT NULL, "uuid_name" character varying NOT NULL, "extension" character varying NOT NULL, "size" bigint NOT NULL, "content_type" character varying NOT NULL, CONSTRAINT "uq_files_uuid_name" UNIQUE ("uuid_name"), CONSTRAINT "PK_6c16b9093a142e0e7613b04a3d9" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_files_organization_id_trackable_id_trackable_type" ON "files" ("organization_id", "trackable_id", "trackable_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_files_trackable_id_trackable_type" ON "files" ("trackable_id", "trackable_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_files_organization_id" ON "files" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "email_accounts" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "user_id" integer NOT NULL, "email" character varying NOT NULL, "name" character varying, "provider" character varying NOT NULL, "access_token" text, "access_token_expires_at" TIMESTAMP, "refresh_token" text, "smtp_host" character varying, "smtp_port" integer, "smtp_username" character varying, "smtp_password" character varying, "smtp_secure" boolean, "imap_host" character varying, "imap_port" integer, "imap_username" character varying, "imap_password" character varying, "imap_secure" boolean, "trust_invalid_certificate" boolean NOT NULL DEFAULT false, CONSTRAINT "PK_ba6b058deddd01dd99377a65ce0" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_accounts_email" ON "email_accounts" ("email") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_accounts_user_id" ON "email_accounts" ("user_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_accounts_organization_id" ON "email_accounts" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "email_recipients" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "email_id" integer NOT NULL, "email" character varying NOT NULL, "name" character varying, "type" character varying NOT NULL DEFAULT 'To', CONSTRAINT "PK_4a507cbd8d2831e7bf9a437e147" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_recipients_type" ON "email_recipients" ("type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_recipients_email_id" ON "email_recipients" ("email_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "email_associations" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "email_id" integer NOT NULL, "trackable_id" integer NOT NULL, "trackable_type" character varying NOT NULL, CONSTRAINT "uq_email_associations_email_id_trackable_id_trackable_type" UNIQUE ("email_id", "trackable_id", "trackable_type"), CONSTRAINT "PK_9990339bd1313e0fb367c8c178e" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_associations_trackable_id_trackable_type" ON "email_associations" ("trackable_id", "trackable_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_associations_email_id" ON "email_associations" ("email_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "email_attachments" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "email_id" integer NOT NULL, "filename" character varying NOT NULL, "size" bigint NOT NULL DEFAULT '0', "content_type" character varying, CONSTRAINT "PK_e11a47d59e6c93a48cd3832ab94" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_email_attachments_email_id" ON "email_attachments" ("email_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "emails" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "user_id" integer NOT NULL, "email_account_id" integer, "message_id" character varying, "from_email" character varying NOT NULL, "from_name" character varying, "subject" character varying NOT NULL, "body" text NOT NULL, "body_json" jsonb NOT NULL DEFAULT '{}', "status" character varying NOT NULL DEFAULT 'Draft', "direction" character varying NOT NULL DEFAULT 'Outbound', "sent_at" TIMESTAMP, "clicks" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_a54dcebef8d05dca7e839749571" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_emails_organization_id" ON "emails" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "deals_contacts" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deal_id" integer NOT NULL, "contact_id" integer NOT NULL, "is_primary" boolean NOT NULL DEFAULT false, "buying_role" character varying, CONSTRAINT "uq_deals_contacts_deal_id_contact_id" UNIQUE ("deal_id", "contact_id"), CONSTRAINT "PK_04289fe1de463b9cf83232fc306" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deals_contacts_deal_id_contact_id" ON "deals_contacts" ("deal_id", "contact_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "contacts" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "first_name" character varying NOT NULL, "last_name" character varying, "email" character varying NOT NULL, "contact_number" character varying, "job_title" character varying, "department" character varying, "company_name" character varying, "contact_status" character varying, "nurture_reason" character varying, "re_engagement_date" date, "disqualification_reason" character varying, "disqualification_notes" text, "original_source" character varying, "original_source_detail" character varying, "latest_source" character varying, "latest_source_detail" character varying, "first_touch_campaign" character varying, "latest_touch_campaign" character varying, "last_marketing_activity_date" TIMESTAMP, "last_marketing_activity_type" character varying, "marketing_touch_count" integer NOT NULL DEFAULT '0', "last_sales_activity_date" TIMESTAMP, "next_activity_date" TIMESTAMP, "city" character varying, "state" character varying, "country" character varying, "organization_id" integer NOT NULL, "owner_id" integer NOT NULL, "company_id" integer, CONSTRAINT "PK_b99cd40cfd66a99f1571f4f72e6" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contacts_owner_id" ON "contacts" ("owner_id") `,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "idx_contacts_organization_id_email" ON "contacts" ("organization_id", "email") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_contacts_organization_id" ON "contacts" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "companies" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "domain" character varying NOT NULL, "industry" character varying, "city" character varying, "state" character varying, "country" character varying, "employee_size" character varying, "target_segment" character varying, "account_tier" character varying, "account_status" character varying, "primary_use_case" character varying, "primary_pain" text, "strategic_logo" boolean NOT NULL DEFAULT false, "organization_id" integer NOT NULL, "owner_id" integer NOT NULL, CONSTRAINT "PK_d4bc3e82a314fa9e29f652c2c22" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_companies_owner_id" ON "companies" ("owner_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_companies_organization_id_name" ON "companies" ("organization_id", "name") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_companies_organization_id" ON "companies" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "deals_companies" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deal_id" integer NOT NULL, "company_id" integer NOT NULL, "is_primary" boolean NOT NULL DEFAULT false, CONSTRAINT "uq_deals_companies_deal_id_company_id" UNIQUE ("deal_id", "company_id"), CONSTRAINT "PK_23f34589f9744a6b0fec988957f" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deals_companies_deal_id_company_id" ON "deals_companies" ("deal_id", "company_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "deals" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "deleted_at" TIMESTAMP, "name" character varying NOT NULL, "organization_id" integer NOT NULL, "pipeline_id" integer NOT NULL, "stage_id" integer NOT NULL, "owner_id" integer, "currency" character varying, "amount" numeric(19,2), "close_date" date, "type" character varying, "priority" character varying, "next_step" character varying, "next_step_date" date, "primary_use_case" character varying, "pain_desired_outcome" text, "urgency" character varying, "decision_maker_access" boolean NOT NULL DEFAULT false, "budget_strategic_value" character varying, "partnership_capacity" character varying, "technical_requirements" text, "engagement_type" character varying, "proposal_date" date, "contract_date" date, "closed_lost_reason" character varying, CONSTRAINT "PK_8c66f03b250f613ff8615940b4b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deals_organization_id_pipeline_id_stage_id" ON "deals" ("organization_id", "pipeline_id", "stage_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deals_organization_id_stage_id" ON "deals" ("organization_id", "stage_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deals_organization_id_pipeline_id" ON "deals" ("organization_id", "pipeline_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_deals_organization_id" ON "deals" ("organization_id") `,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."record_associations_record_type_enum" AS ENUM('contact', 'company', 'deal')`,
    );
    await queryRunner.query(
      `CREATE TYPE "public"."record_associations_associated_type_enum" AS ENUM('contact', 'company', 'deal')`,
    );
    await queryRunner.query(
      `CREATE TABLE "record_associations" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "record_type" "public"."record_associations_record_type_enum" NOT NULL, "record_id" integer NOT NULL, "associated_type" "public"."record_associations_associated_type_enum" NOT NULL, "associated_id" integer NOT NULL, "metadata" jsonb, CONSTRAINT "uq_record_associations_org_pair" UNIQUE ("organization_id", "record_type", "record_id", "associated_type", "associated_id"), CONSTRAINT "PK_1270b01db7591e4dd8f47685e6b" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_record_associations_target" ON "record_associations" ("organization_id", "associated_type", "associated_id") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_record_associations_source" ON "record_associations" ("organization_id", "record_type", "record_id") `,
    );
    await queryRunner.query(
      `CREATE TABLE "activities" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "trackable_id" integer NOT NULL, "trackable_type" character varying NOT NULL, "action" character varying NOT NULL, "parameters" jsonb NOT NULL, "source" character varying, "campaign" character varying, "owner_id" integer NOT NULL, "recipient_id" integer, "recipient_type" character varying, CONSTRAINT "PK_7f4004429f731ffb9c88eb486a8" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_activities_organization_id_trackable_id_trackable_type" ON "activities" ("organization_id", "trackable_id", "trackable_type") `,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_activities_organization_id" ON "activities" ("organization_id") `,
    );
    await queryRunner.query(
      `ALTER TABLE "user_otps" ADD CONSTRAINT "FK_e91ac77ead5e7f97b11a6fba6b3" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "stages" ADD CONSTRAINT "FK_ea5edc95a1956539edaa4b7e5e7" FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "pipelines" ADD CONSTRAINT "FK_7561aa4c56343cfac190f868e5c" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "organizations_users" ADD CONSTRAINT "FK_2988713747e3b69e9522901f267" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "organizations_users" ADD CONSTRAINT "FK_e0e76d9c419e1d6c6608fc481b6" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_associations" ADD CONSTRAINT "FK_517a4262372e71943d68f2acf73" FOREIGN KEY ("task_id") REFERENCES "tasks"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD CONSTRAINT "FK_44a9b5209cdfd6f72fb09a7c994" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD CONSTRAINT "FK_5770b28d72ca90c43b1381bf787" FOREIGN KEY ("assigned_to") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD CONSTRAINT "FK_d9dcae6db9baed50f92bd88933a" FOREIGN KEY ("completed_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" ADD CONSTRAINT "FK_9fc727aef9e222ebd09dc8dac08" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "dns_records" ADD CONSTRAINT "FK_485b0e4fb60db46f07a803dce6b" FOREIGN KEY ("domain_id") REFERENCES "sender_domains"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sender_domains" ADD CONSTRAINT "FK_4ab1ccc390cfaa5477c78374cb9" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sender_emails" ADD CONSTRAINT "FK_4dd8d8347abb56a99370b0ee5d2" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sender_emails" ADD CONSTRAINT "FK_601f47bf6e6e665cbcfea6c4dfe" FOREIGN KEY ("domain_id") REFERENCES "sender_domains"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "sdk_api_keys" ADD CONSTRAINT "FK_81cfd0767da0f1776b12321e804" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD CONSTRAINT "FK_cb7b1fb018b296f2107e998b2ff" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" ADD CONSTRAINT "FK_9a8a82462cab47c73d25f49261f" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "note_associations" ADD CONSTRAINT "FK_ce84dd0da127c94dabfdd8a352f" FOREIGN KEY ("note_id") REFERENCES "notes"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notes" ADD CONSTRAINT "FK_67ac36febe55675fe7e04b53b53" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "notes" ADD CONSTRAINT "FK_b86c5f2b5de1e7a3d2a428cfb55" FOREIGN KEY ("created_by") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_accounts" ADD CONSTRAINT "FK_306e042882bde290e6243d54a7a" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_accounts" ADD CONSTRAINT "FK_162eb2b3082e24aaf53c939ecf2" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_recipients" ADD CONSTRAINT "FK_1d139488eeb742667294cf53c8c" FOREIGN KEY ("email_id") REFERENCES "emails"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_associations" ADD CONSTRAINT "FK_35c802a3a983cb8e9c98248ffc2" FOREIGN KEY ("email_id") REFERENCES "emails"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_attachments" ADD CONSTRAINT "FK_cb242e9da1a6ee3f439d8979b1b" FOREIGN KEY ("email_id") REFERENCES "emails"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emails" ADD CONSTRAINT "FK_eade92c3753ec9a8dd8f8ec05bd" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emails" ADD CONSTRAINT "FK_4c1f50332557b4c0adb2c6cac41" FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "emails" ADD CONSTRAINT "FK_f0635a2169024715ff42b95fe0d" FOREIGN KEY ("email_account_id") REFERENCES "email_accounts"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_contacts" ADD CONSTRAINT "FK_94cdc1a76ade6e2edbdcbe0ddce" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_contacts" ADD CONSTRAINT "FK_18b2c3d95777957e6867b03dc89" FOREIGN KEY ("contact_id") REFERENCES "contacts"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "contacts" ADD CONSTRAINT "FK_0799185e89f0eec8f7ec05a5bb8" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "contacts" ADD CONSTRAINT "FK_ac270d32a01ee22d2e98a8f8532" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "contacts" ADD CONSTRAINT "FK_b53945f3dfe982678bfeb5e1b4f" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "companies" ADD CONSTRAINT "FK_4a99045ca7335fb66fa4a15f8ae" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "companies" ADD CONSTRAINT "FK_df63e1563bbd91b428b5c50d8ad" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_companies" ADD CONSTRAINT "FK_1a5c8986e1e780da72931754589" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_companies" ADD CONSTRAINT "FK_b15bd7ac3efe03edb7ede33d06b" FOREIGN KEY ("company_id") REFERENCES "companies"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD CONSTRAINT "FK_f230a7e3eddfae196239343ae97" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD CONSTRAINT "FK_9e8ce2b9d84c7fb97105ce7f007" FOREIGN KEY ("pipeline_id") REFERENCES "pipelines"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD CONSTRAINT "FK_23f5265469e4b4daea988d91465" FOREIGN KEY ("stage_id") REFERENCES "stages"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD CONSTRAINT "FK_39cb9fb7b130a5e5f7c5e290665" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "record_associations" ADD CONSTRAINT "fk_record_associations_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "activities" ADD CONSTRAINT "FK_98a034f3603f95ab549c4259147" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
    await queryRunner.query(
      `ALTER TABLE "activities" ADD CONSTRAINT "FK_5546fd6565cf2441fc400728014" FOREIGN KEY ("owner_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "activities" DROP CONSTRAINT "FK_5546fd6565cf2441fc400728014"`,
    );
    await queryRunner.query(
      `ALTER TABLE "activities" DROP CONSTRAINT "FK_98a034f3603f95ab549c4259147"`,
    );
    await queryRunner.query(
      `ALTER TABLE "record_associations" DROP CONSTRAINT "fk_record_associations_organization"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" DROP CONSTRAINT "FK_39cb9fb7b130a5e5f7c5e290665"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" DROP CONSTRAINT "FK_23f5265469e4b4daea988d91465"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" DROP CONSTRAINT "FK_9e8ce2b9d84c7fb97105ce7f007"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" DROP CONSTRAINT "FK_f230a7e3eddfae196239343ae97"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_companies" DROP CONSTRAINT "FK_b15bd7ac3efe03edb7ede33d06b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_companies" DROP CONSTRAINT "FK_1a5c8986e1e780da72931754589"`,
    );
    await queryRunner.query(
      `ALTER TABLE "companies" DROP CONSTRAINT "FK_df63e1563bbd91b428b5c50d8ad"`,
    );
    await queryRunner.query(
      `ALTER TABLE "companies" DROP CONSTRAINT "FK_4a99045ca7335fb66fa4a15f8ae"`,
    );
    await queryRunner.query(
      `ALTER TABLE "contacts" DROP CONSTRAINT "FK_b53945f3dfe982678bfeb5e1b4f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "contacts" DROP CONSTRAINT "FK_ac270d32a01ee22d2e98a8f8532"`,
    );
    await queryRunner.query(
      `ALTER TABLE "contacts" DROP CONSTRAINT "FK_0799185e89f0eec8f7ec05a5bb8"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_contacts" DROP CONSTRAINT "FK_18b2c3d95777957e6867b03dc89"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals_contacts" DROP CONSTRAINT "FK_94cdc1a76ade6e2edbdcbe0ddce"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emails" DROP CONSTRAINT "FK_f0635a2169024715ff42b95fe0d"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emails" DROP CONSTRAINT "FK_4c1f50332557b4c0adb2c6cac41"`,
    );
    await queryRunner.query(
      `ALTER TABLE "emails" DROP CONSTRAINT "FK_eade92c3753ec9a8dd8f8ec05bd"`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_attachments" DROP CONSTRAINT "FK_cb242e9da1a6ee3f439d8979b1b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_associations" DROP CONSTRAINT "FK_35c802a3a983cb8e9c98248ffc2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_recipients" DROP CONSTRAINT "FK_1d139488eeb742667294cf53c8c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_accounts" DROP CONSTRAINT "FK_162eb2b3082e24aaf53c939ecf2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "email_accounts" DROP CONSTRAINT "FK_306e042882bde290e6243d54a7a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notes" DROP CONSTRAINT "FK_b86c5f2b5de1e7a3d2a428cfb55"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notes" DROP CONSTRAINT "FK_67ac36febe55675fe7e04b53b53"`,
    );
    await queryRunner.query(
      `ALTER TABLE "note_associations" DROP CONSTRAINT "FK_ce84dd0da127c94dabfdd8a352f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP CONSTRAINT "FK_9a8a82462cab47c73d25f49261f"`,
    );
    await queryRunner.query(
      `ALTER TABLE "notifications" DROP CONSTRAINT "FK_cb7b1fb018b296f2107e998b2ff"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sdk_api_keys" DROP CONSTRAINT "FK_81cfd0767da0f1776b12321e804"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sender_emails" DROP CONSTRAINT "FK_601f47bf6e6e665cbcfea6c4dfe"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sender_emails" DROP CONSTRAINT "FK_4dd8d8347abb56a99370b0ee5d2"`,
    );
    await queryRunner.query(
      `ALTER TABLE "sender_domains" DROP CONSTRAINT "FK_4ab1ccc390cfaa5477c78374cb9"`,
    );
    await queryRunner.query(
      `ALTER TABLE "dns_records" DROP CONSTRAINT "FK_485b0e4fb60db46f07a803dce6b"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" DROP CONSTRAINT "FK_9fc727aef9e222ebd09dc8dac08"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" DROP CONSTRAINT "FK_d9dcae6db9baed50f92bd88933a"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" DROP CONSTRAINT "FK_5770b28d72ca90c43b1381bf787"`,
    );
    await queryRunner.query(
      `ALTER TABLE "tasks" DROP CONSTRAINT "FK_44a9b5209cdfd6f72fb09a7c994"`,
    );
    await queryRunner.query(
      `ALTER TABLE "task_associations" DROP CONSTRAINT "FK_517a4262372e71943d68f2acf73"`,
    );
    await queryRunner.query(
      `ALTER TABLE "organizations_users" DROP CONSTRAINT "FK_e0e76d9c419e1d6c6608fc481b6"`,
    );
    await queryRunner.query(
      `ALTER TABLE "organizations_users" DROP CONSTRAINT "FK_2988713747e3b69e9522901f267"`,
    );
    await queryRunner.query(
      `ALTER TABLE "pipelines" DROP CONSTRAINT "FK_7561aa4c56343cfac190f868e5c"`,
    );
    await queryRunner.query(
      `ALTER TABLE "stages" DROP CONSTRAINT "FK_ea5edc95a1956539edaa4b7e5e7"`,
    );
    await queryRunner.query(
      `ALTER TABLE "user_otps" DROP CONSTRAINT "FK_e91ac77ead5e7f97b11a6fba6b3"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_activities_organization_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_activities_organization_id_trackable_id_trackable_type"`,
    );
    await queryRunner.query(`DROP TABLE "activities"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_record_associations_source"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_record_associations_target"`,
    );
    await queryRunner.query(`DROP TABLE "record_associations"`);
    await queryRunner.query(
      `DROP TYPE "public"."record_associations_associated_type_enum"`,
    );
    await queryRunner.query(
      `DROP TYPE "public"."record_associations_record_type_enum"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_deals_organization_id"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_deals_organization_id_pipeline_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_deals_organization_id_stage_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_deals_organization_id_pipeline_id_stage_id"`,
    );
    await queryRunner.query(`DROP TABLE "deals"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_deals_companies_deal_id_company_id"`,
    );
    await queryRunner.query(`DROP TABLE "deals_companies"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_companies_organization_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_companies_organization_id_name"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_companies_owner_id"`);
    await queryRunner.query(`DROP TABLE "companies"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_contacts_organization_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_contacts_organization_id_email"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_contacts_owner_id"`);
    await queryRunner.query(`DROP TABLE "contacts"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_deals_contacts_deal_id_contact_id"`,
    );
    await queryRunner.query(`DROP TABLE "deals_contacts"`);
    await queryRunner.query(`DROP INDEX "public"."idx_emails_organization_id"`);
    await queryRunner.query(`DROP TABLE "emails"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_email_attachments_email_id"`,
    );
    await queryRunner.query(`DROP TABLE "email_attachments"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_email_associations_email_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_email_associations_trackable_id_trackable_type"`,
    );
    await queryRunner.query(`DROP TABLE "email_associations"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_email_recipients_email_id"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_email_recipients_type"`);
    await queryRunner.query(`DROP TABLE "email_recipients"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_email_accounts_organization_id"`,
    );
    await queryRunner.query(`DROP INDEX "public"."idx_email_accounts_user_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_email_accounts_email"`);
    await queryRunner.query(`DROP TABLE "email_accounts"`);
    await queryRunner.query(`DROP INDEX "public"."idx_files_organization_id"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_files_trackable_id_trackable_type"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_files_organization_id_trackable_id_trackable_type"`,
    );
    await queryRunner.query(`DROP TABLE "files"`);
    await queryRunner.query(`DROP INDEX "public"."idx_notes_organization_id"`);
    await queryRunner.query(`DROP TABLE "notes"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_note_associations_note_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_note_associations_trackable_id_trackable_type"`,
    );
    await queryRunner.query(`DROP TABLE "note_associations"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_notifications_organization_id_user_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_notifications_user_id_is_read"`,
    );
    await queryRunner.query(`DROP TABLE "notifications"`);
    await queryRunner.query(`DROP INDEX "public"."idx_sdk_api_keys_api_key"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_sdk_api_keys_organization_id"`,
    );
    await queryRunner.query(`DROP TABLE "sdk_api_keys"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_sender_emails_organization_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_sender_emails_domain_id"`,
    );
    await queryRunner.query(`DROP TABLE "sender_emails"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_sender_domains_organization_id"`,
    );
    await queryRunner.query(`DROP TABLE "sender_domains"`);
    await queryRunner.query(`DROP INDEX "public"."idx_dns_records_domain_id"`);
    await queryRunner.query(`DROP TABLE "dns_records"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_organization_id"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_remind_at"`);
    await queryRunner.query(`DROP INDEX "public"."idx_tasks_status"`);
    await queryRunner.query(`DROP TABLE "tasks"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_task_associations_task_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_task_associations_trackable_id_trackable_type"`,
    );
    await queryRunner.query(`DROP TABLE "task_associations"`);
    await queryRunner.query(`DROP INDEX "public"."idx_users_email"`);
    await queryRunner.query(`DROP TABLE "users"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_organizations_users_organization_id_user_id"`,
    );
    await queryRunner.query(
      `DROP INDEX "public"."idx_organizations_users_user_id"`,
    );
    await queryRunner.query(`DROP TABLE "organizations_users"`);
    await queryRunner.query(`DROP INDEX "public"."idx_organizations_name"`);
    await queryRunner.query(`DROP TABLE "organizations"`);
    await queryRunner.query(
      `DROP INDEX "public"."idx_pipelines_organization_id"`,
    );
    await queryRunner.query(`DROP TABLE "pipelines"`);
    await queryRunner.query(`DROP INDEX "public"."idx_stages_pipeline_id"`);
    await queryRunner.query(`DROP TABLE "stages"`);
    await queryRunner.query(`DROP TABLE "user_otps"`);
  }
}
