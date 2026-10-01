import { MigrationInterface, QueryRunner } from "typeorm";

export class InitialSchema1790860380758 implements MigrationInterface {
    name = 'InitialSchema1790860380758'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."record_associations_record_type_enum" AS ENUM('contact', 'company', 'deal')`);
        await queryRunner.query(`CREATE TYPE "public"."record_associations_associated_type_enum" AS ENUM('contact', 'company', 'deal')`);
        await queryRunner.query(`CREATE TABLE "record_associations" ("id" SERIAL NOT NULL, "created_by" integer, "updated_by" integer, "created_at" TIMESTAMP NOT NULL DEFAULT now(), "updated_at" TIMESTAMP NOT NULL DEFAULT now(), "organization_id" integer NOT NULL, "record_type" "public"."record_associations_record_type_enum" NOT NULL, "record_id" integer NOT NULL, "associated_type" "public"."record_associations_associated_type_enum" NOT NULL, "associated_id" integer NOT NULL, "metadata" jsonb, CONSTRAINT "uq_record_associations_org_pair" UNIQUE ("organization_id", "record_type", "record_id", "associated_type", "associated_id"), CONSTRAINT "PK_1270b01db7591e4dd8f47685e6b" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE INDEX "idx_record_associations_target" ON "record_associations" ("organization_id", "associated_type", "associated_id") `);
        await queryRunner.query(`CREATE INDEX "idx_record_associations_source" ON "record_associations" ("organization_id", "record_type", "record_id") `);
        await queryRunner.query(`ALTER TABLE "stages" DROP COLUMN "category"`);
        await queryRunner.query(`ALTER TABLE "contacts" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "companies" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "deals" ADD "deleted_at" TIMESTAMP`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "first_name" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" SET NOT NULL`);
        await queryRunner.query(`ALTER TABLE "deals" ALTER COLUMN "amount" TYPE numeric`);
        await queryRunner.query(`ALTER TABLE "record_associations" ADD CONSTRAINT "fk_record_associations_organization" FOREIGN KEY ("organization_id") REFERENCES "organizations"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "record_associations" DROP CONSTRAINT "fk_record_associations_organization"`);
        await queryRunner.query(`ALTER TABLE "deals" ALTER COLUMN "amount" TYPE numeric`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "password" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "users" ALTER COLUMN "first_name" DROP NOT NULL`);
        await queryRunner.query(`ALTER TABLE "deals" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "companies" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "contacts" DROP COLUMN "deleted_at"`);
        await queryRunner.query(`ALTER TABLE "stages" ADD "category" character varying(50) DEFAULT 'Open'`);
        await queryRunner.query(`DROP INDEX "public"."idx_record_associations_source"`);
        await queryRunner.query(`DROP INDEX "public"."idx_record_associations_target"`);
        await queryRunner.query(`DROP TABLE "record_associations"`);
        await queryRunner.query(`DROP TYPE "public"."record_associations_associated_type_enum"`);
        await queryRunner.query(`DROP TYPE "public"."record_associations_record_type_enum"`);
    }

}
