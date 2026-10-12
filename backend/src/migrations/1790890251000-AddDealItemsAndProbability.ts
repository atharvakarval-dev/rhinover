import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDealItemsAndProbability1790890251000
  implements MigrationInterface
{
  name = 'AddDealItemsAndProbability1790890251000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "probability" integer DEFAULT 100`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "expected_deal_value" decimal(19, 2)`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" ADD COLUMN IF NOT EXISTS "closed_lost_notes" text`,
    );

    await queryRunner.query(
      `CREATE TABLE IF NOT EXISTS "deal_items" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deal_id" integer NOT NULL,
        "name" character varying NOT NULL,
        "description" text,
        "quantity" decimal(10, 2) NOT NULL DEFAULT 1,
        "unit_price" decimal(19, 2) NOT NULL DEFAULT 0,
        "discount_percentage" decimal(5, 2) NOT NULL DEFAULT 0,
        "tax_percentage" decimal(5, 2) NOT NULL DEFAULT 0,
        "amount" decimal(19, 2) NOT NULL DEFAULT 0,
        CONSTRAINT "PK_deal_items" PRIMARY KEY ("id"),
        CONSTRAINT "FK_deal_items_deal" FOREIGN KEY ("deal_id") REFERENCES "deals"("id") ON DELETE CASCADE
      )`,
    );

    await queryRunner.query(
      `CREATE INDEX IF NOT EXISTS "idx_deal_items_deal_id" ON "deal_items" ("deal_id")`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "deal_items"`);
    await queryRunner.query(
      `ALTER TABLE "deals" DROP COLUMN IF EXISTS "closed_lost_notes"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" DROP COLUMN IF EXISTS "expected_deal_value"`,
    );
    await queryRunner.query(
      `ALTER TABLE "deals" DROP COLUMN IF EXISTS "probability"`,
    );
  }
}
