import { MigrationInterface, QueryRunner } from 'typeorm';

const valueTables = [
  'custom_property_contact_values',
  'custom_property_company_values',
  'custom_property_deal_values',
] as const;

export class CustomPropertyReferentialValues1790890248000 implements MigrationInterface {
  name = 'CustomPropertyReferentialValues1790890248000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const invalidRows: Array<{ count: string }> = await queryRunner.query(`
      SELECT COUNT(*)::text AS count
      FROM custom_property_values v
      WHERE NOT (
        (v.object_type = 'contact' AND EXISTS (
          SELECT 1 FROM contacts r
          WHERE r.id = v.record_id AND r.organization_id = v.organization_id
        )) OR
        (v.object_type = 'company' AND EXISTS (
          SELECT 1 FROM companies r
          WHERE r.id = v.record_id AND r.organization_id = v.organization_id
        )) OR
        (v.object_type = 'deal' AND EXISTS (
          SELECT 1 FROM deals r
          WHERE r.id = v.record_id AND r.organization_id = v.organization_id
        ))
      ) OR NOT EXISTS (
        SELECT 1 FROM custom_properties p
        WHERE p.id = v.property_id
          AND p.organization_id = v.organization_id
          AND p.object_type = v.object_type
      )
    `);
    if (Number(invalidRows[0]?.count ?? 0) > 0) {
      throw new Error(
        `Cannot migrate custom-property values: ${invalidRows[0].count} orphaned or mismatched rows exist. Repair them before retrying.`,
      );
    }

    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_contacts_organization_id_id" ON "contacts" ("organization_id", "id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_companies_organization_id_id" ON "companies" ("organization_id", "id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_deals_organization_id_id" ON "deals" ("organization_id", "id")`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX "uq_custom_properties_organization_object_id" ON "custom_properties" ("organization_id", "object_type", "id")`,
    );

    for (const [table, objectType, recordTable] of [
      ['custom_property_contact_values', 'contact', 'contacts'],
      ['custom_property_company_values', 'company', 'companies'],
      ['custom_property_deal_values', 'deal', 'deals'],
    ]) {
      await queryRunner.query(`
        CREATE TABLE "${table}" (
          "id" SERIAL NOT NULL,
          "created_by" integer,
          "updated_by" integer,
          "created_at" TIMESTAMP NOT NULL DEFAULT now(),
          "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
          "organization_id" integer NOT NULL,
          "object_type" character varying(32) NOT NULL DEFAULT '${objectType}',
          "record_id" integer NOT NULL,
          "property_id" integer NOT NULL,
          "value" jsonb NOT NULL,
          "value_text" text,
          "value_number" numeric(20,6),
          "value_date" date,
          "value_datetime" timestamptz,
          "value_boolean" boolean,
          "value_json" jsonb,
          CONSTRAINT "PK_${table}" PRIMARY KEY ("id"),
          CONSTRAINT "ck_${table}_object_type" CHECK ("object_type" = '${objectType}'),
          CONSTRAINT "uq_${table}_record_property"
            UNIQUE ("organization_id", "record_id", "property_id"),
          CONSTRAINT "ck_${table}_one_typed_value"
            CHECK (num_nonnulls("value_text", "value_number", "value_date",
                                "value_datetime", "value_boolean", "value_json") = 1),
          CONSTRAINT "fk_${table}_record_tenant"
            FOREIGN KEY ("organization_id", "record_id")
            REFERENCES "${recordTable}" ("organization_id", "id") ON DELETE CASCADE,
          CONSTRAINT "fk_${table}_property_tenant_object"
            FOREIGN KEY ("organization_id", "object_type", "property_id")
            REFERENCES "custom_properties" ("organization_id", "object_type", "id")
        )
      `);
      await queryRunner.query(`
        CREATE INDEX "idx_${table}_org_property"
        ON "${table}" ("organization_id", "property_id")
      `);
      for (const [suffix, column] of [
        ['number', 'value_number'],
        ['date', 'value_date'],
        ['datetime', 'value_datetime'],
        ['boolean', 'value_boolean'],
      ]) {
        await queryRunner.query(`
          CREATE INDEX "idx_${table}_org_property_${suffix}"
          ON "${table}" ("organization_id", "property_id", "${column}")
          WHERE "${column}" IS NOT NULL
        `);
      }
      await queryRunner.query(`
        INSERT INTO "${table}"
          ("created_by", "updated_by", "created_at", "updated_at",
           "organization_id", "object_type", "record_id", "property_id", "value")
        SELECT v.created_by, v.updated_by, v.created_at, v.updated_at,
               v.organization_id, v.object_type, v.record_id, v.property_id, v.value
        FROM custom_property_values v
        WHERE v.object_type = '${objectType}'
          AND v.value IS NOT NULL
          AND v.value <> 'null'::jsonb
          AND v.value <> '""'::jsonb
      `);
    }

    await queryRunner.query(`
      CREATE TABLE "custom_property_value_history" (
        "id" SERIAL NOT NULL,
        "created_by" integer,
        "updated_by" integer,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "organization_id" integer NOT NULL,
        "object_type" character varying(32) NOT NULL,
        "contact_id" integer,
        "company_id" integer,
        "deal_id" integer,
        "property_id" integer NOT NULL,
        "old_value" jsonb,
        "new_value" jsonb,
        "source" character varying(20) NOT NULL DEFAULT 'ui',
        CONSTRAINT "PK_custom_property_value_history" PRIMARY KEY ("id"),
        CONSTRAINT "ck_custom_property_value_history_record" CHECK (
          ("object_type" = 'contact' AND "contact_id" IS NOT NULL AND "company_id" IS NULL AND "deal_id" IS NULL) OR
          ("object_type" = 'company' AND "company_id" IS NOT NULL AND "contact_id" IS NULL AND "deal_id" IS NULL) OR
          ("object_type" = 'deal' AND "deal_id" IS NOT NULL AND "contact_id" IS NULL AND "company_id" IS NULL)
        ),
        CONSTRAINT "fk_custom_property_value_history_contact_tenant"
          FOREIGN KEY ("organization_id", "contact_id")
          REFERENCES "contacts" ("organization_id", "id"),
        CONSTRAINT "fk_custom_property_value_history_company_tenant"
          FOREIGN KEY ("organization_id", "company_id")
          REFERENCES "companies" ("organization_id", "id"),
        CONSTRAINT "fk_custom_property_value_history_deal_tenant"
          FOREIGN KEY ("organization_id", "deal_id")
          REFERENCES "deals" ("organization_id", "id"),
        CONSTRAINT "fk_custom_property_value_history_property_tenant_object"
          FOREIGN KEY ("organization_id", "object_type", "property_id")
          REFERENCES "custom_properties" ("organization_id", "object_type", "id")
      )
    `);
    await queryRunner.query(`
      CREATE INDEX "idx_custom_property_value_history_org_property"
      ON "custom_property_value_history" ("organization_id", "property_id", "id")
    `);

    await queryRunner.query(`
      CREATE FUNCTION normalize_custom_property_record_value() RETURNS trigger AS $$
      DECLARE property_type text;
      BEGIN
        SELECT field_type INTO property_type
          FROM custom_properties
         WHERE id = NEW.property_id
           AND organization_id = NEW.organization_id
           AND object_type = NEW.object_type;

        NEW.value_text := NULL;
        NEW.value_number := NULL;
        NEW.value_date := NULL;
        NEW.value_datetime := NULL;
        NEW.value_boolean := NULL;
        NEW.value_json := NULL;

        CASE property_type
          WHEN 'text' THEN NEW.value_text := NEW.value #>> '{}';
          WHEN 'url' THEN NEW.value_text := NEW.value #>> '{}';
          WHEN 'select' THEN NEW.value_text := NEW.value #>> '{}';
          WHEN 'number' THEN NEW.value_number := (NEW.value #>> '{}')::numeric;
          WHEN 'currency' THEN NEW.value_number := (NEW.value #>> '{}')::numeric;
          WHEN 'date' THEN NEW.value_date := (NEW.value #>> '{}')::date;
          WHEN 'datetime' THEN NEW.value_datetime := (NEW.value #>> '{}')::timestamptz;
          WHEN 'boolean' THEN NEW.value_boolean := (NEW.value #>> '{}')::boolean;
          WHEN 'user' THEN NEW.value_number := (NEW.value #>> '{}')::numeric;
          WHEN 'multi_select' THEN NEW.value_json := NEW.value;
          ELSE RAISE EXCEPTION 'Unsupported custom-property type: %', property_type
            USING ERRCODE = '23514';
        END CASE;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);

    for (const table of valueTables) {
      await queryRunner.query(`
        CREATE TRIGGER trg_${table}_normalize_value
        BEFORE INSERT OR UPDATE ON "${table}"
        FOR EACH ROW EXECUTE FUNCTION normalize_custom_property_record_value()
      `);
      await queryRunner.query(`
        CREATE TRIGGER trg_${table}_unique_value
        BEFORE INSERT OR UPDATE OR DELETE ON "${table}"
        FOR EACH ROW EXECUTE FUNCTION sync_custom_property_unique_value()
      `);
    }
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    for (const table of valueTables) {
      await queryRunner.query(
        `DROP TRIGGER IF EXISTS trg_${table}_normalize_value ON "${table}"`,
      );
      await queryRunner.query(
        `DROP TRIGGER IF EXISTS trg_${table}_unique_value ON "${table}"`,
      );
      await queryRunner.query(`DROP TABLE IF EXISTS "${table}"`);
    }
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS normalize_custom_property_record_value()`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS "custom_property_value_history"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_custom_properties_organization_object_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_contacts_organization_id_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_companies_organization_id_id"`,
    );
    await queryRunner.query(
      `DROP INDEX IF EXISTS "uq_deals_organization_id_id"`,
    );
  }
}
