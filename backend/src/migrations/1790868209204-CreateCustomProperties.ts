import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateCustomProperties1790868209204 implements MigrationInterface {
  name = 'CreateCustomProperties1790868209204';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "custom_property_groups" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "name" character varying(120) NOT NULL, "position" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_custom_property_groups" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_custom_property_groups_org_name" ON "custom_property_groups" ("organization_id", "name")`,
    );
    await queryRunner.query(
      `CREATE TABLE "custom_properties" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "object_type" character varying(32) NOT NULL, "key" character varying(80) NOT NULL, "label" character varying(120) NOT NULL, "field_type" character varying(32) NOT NULL, "group_id" integer, "options" jsonb NOT NULL DEFAULT '[]'::jsonb, "validation" jsonb NOT NULL DEFAULT '{}'::jsonb, "required" boolean NOT NULL DEFAULT false, "unique" boolean NOT NULL DEFAULT false, "position" integer NOT NULL DEFAULT '0', CONSTRAINT "PK_custom_properties" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_custom_properties_org_object_key" ON "custom_properties" ("organization_id", "object_type", "key")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_custom_properties_org_group" ON "custom_properties" ("organization_id", "group_id")`,
    );
    await queryRunner.query(
      `CREATE TABLE "custom_property_values" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "object_type" character varying(32) NOT NULL, "record_id" integer NOT NULL, "property_id" integer NOT NULL, "value" jsonb, CONSTRAINT "PK_custom_property_values" PRIMARY KEY ("id"))`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_custom_property_values_org_record_property" ON "custom_property_values" ("organization_id", "object_type", "record_id", "property_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_custom_property_values_org_property" ON "custom_property_values" ("organization_id", "property_id")`,
    );
    await queryRunner.query(
      `CREATE INDEX "idx_custom_property_values_org_record" ON "custom_property_values" ("organization_id", "object_type", "record_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "custom_property_values"`);
    await queryRunner.query(`DROP TABLE "custom_properties"`);
    await queryRunner.query(`DROP TABLE "custom_property_groups"`);
  }
}
