import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateProductsTable1790900000000 implements MigrationInterface {
  name = 'CreateProductsTable1790900000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE IF NOT EXISTS "products" (
        "id" SERIAL PRIMARY KEY,
        "organization_id" integer NOT NULL,
        "name" character varying(255) NOT NULL,
        "sku" character varying(100) NOT NULL,
        "description" text,
        "unit_price" numeric(19, 2) NOT NULL DEFAULT 0.00,
        "currency" character varying(10) NOT NULL DEFAULT 'USD',
        "is_active" boolean NOT NULL DEFAULT true,
        "category" character varying(100),
        "tax_rate" numeric(5, 2) NOT NULL DEFAULT 0.00,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now()
      )
    `);

    await queryRunner.query(`
      CREATE INDEX IF NOT EXISTS "idx_products_org_id" ON "products" ("organization_id");
      CREATE INDEX IF NOT EXISTS "idx_products_sku" ON "products" ("organization_id", "sku");
      CREATE INDEX IF NOT EXISTS "idx_products_is_active" ON "products" ("organization_id", "is_active");
    `);

    await queryRunner.query(`
      ALTER TABLE "deal_items" ADD COLUMN IF NOT EXISTS "product_id" integer;
      CREATE INDEX IF NOT EXISTS "idx_deal_items_product_id" ON "deal_items" ("product_id");
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX IF EXISTS "idx_deal_items_product_id";
      ALTER TABLE "deal_items" DROP COLUMN IF EXISTS "product_id";
      DROP TABLE IF EXISTS "products";
    `);
  }
}
