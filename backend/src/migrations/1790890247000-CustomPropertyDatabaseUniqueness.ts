import { MigrationInterface, QueryRunner } from 'typeorm';

export class CustomPropertyDatabaseUniqueness1790890247000 implements MigrationInterface {
  name = 'CustomPropertyDatabaseUniqueness1790890247000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    const duplicates: Array<{
      organization_id: number;
      object_type: string;
      property_id: number;
    }> = await queryRunner.query(
      `SELECT v.organization_id, v.object_type, v.property_id
         FROM custom_property_values v
         INNER JOIN custom_properties p
           ON p.id = v.property_id
          AND p.organization_id = v.organization_id
          AND p.object_type = v.object_type
         WHERE p.unique = true
           AND v.value IS NOT NULL
           AND v.value <> 'null'::jsonb
           AND v.value <> '""'::jsonb
         GROUP BY v.organization_id, v.object_type, v.property_id, v.value
         HAVING COUNT(*) > 1
         LIMIT 1`,
    );
    if (duplicates.length) {
      throw new Error(
        `Cannot enforce custom-property uniqueness: duplicate values exist for organization ${duplicates[0].organization_id}, object ${duplicates[0].object_type}, property ${duplicates[0].property_id}. Resolve duplicates and retry.`,
      );
    }

    await queryRunner.query(
      `CREATE TABLE "custom_property_unique_values" (
        "organization_id" integer NOT NULL,
        "object_type" character varying(32) NOT NULL,
        "property_id" integer NOT NULL,
        "record_id" integer NOT NULL,
        "canonical_value" text NOT NULL,
        CONSTRAINT "uq_custom_property_unique_value"
          UNIQUE ("organization_id", "object_type", "property_id", "canonical_value"),
        CONSTRAINT "ck_custom_property_unique_value_size"
          CHECK (octet_length("canonical_value") <= 2000)
      )`,
    );

    await queryRunner.query(
      `INSERT INTO "custom_property_unique_values"
        ("organization_id", "object_type", "property_id", "record_id", "canonical_value")
       SELECT v.organization_id, v.object_type, v.property_id, v.record_id, v.value::text
       FROM custom_property_values v
       INNER JOIN custom_properties p
         ON p.id = v.property_id
        AND p.organization_id = v.organization_id
        AND p.object_type = v.object_type
       WHERE p.unique = true
         AND v.value IS NOT NULL
         AND v.value <> 'null'::jsonb
         AND v.value <> '""'::jsonb`,
    );

    await queryRunner.query(`
      CREATE FUNCTION sync_custom_property_unique_value() RETURNS trigger AS $$
      DECLARE
        property_is_unique boolean;
        canonical text;
        existing_record_id integer;
      BEGIN
        IF TG_OP = 'UPDATE' OR TG_OP = 'DELETE' THEN
          DELETE FROM custom_property_unique_values
           WHERE organization_id = OLD.organization_id
             AND object_type = OLD.object_type
             AND property_id = OLD.property_id
             AND record_id = OLD.record_id;
        END IF;

        IF TG_OP = 'DELETE' THEN
          RETURN OLD;
        END IF;

        SELECT p.unique INTO property_is_unique
          FROM custom_properties p
         WHERE p.id = NEW.property_id
           AND p.organization_id = NEW.organization_id
           AND p.object_type = NEW.object_type;

        IF COALESCE(property_is_unique, false)
           AND NEW.value IS NOT NULL
           AND NEW.value <> 'null'::jsonb
           AND NEW.value <> '""'::jsonb THEN
          canonical := NEW.value::text;
          IF octet_length(canonical) > 2000 THEN
            RAISE EXCEPTION 'Unique custom-property values are limited to 2000 bytes'
              USING ERRCODE = '22001';
          END IF;

          INSERT INTO custom_property_unique_values
            (organization_id, object_type, property_id, record_id, canonical_value)
          VALUES
            (NEW.organization_id, NEW.object_type, NEW.property_id, NEW.record_id, canonical)
          ON CONFLICT (organization_id, object_type, property_id, canonical_value)
          DO NOTHING;

          IF NOT FOUND THEN
            SELECT record_id INTO existing_record_id
              FROM custom_property_unique_values
             WHERE organization_id = NEW.organization_id
               AND object_type = NEW.object_type
               AND property_id = NEW.property_id
               AND canonical_value = canonical;
            IF existing_record_id <> NEW.record_id THEN
              RAISE EXCEPTION 'Custom-property value must be unique'
                USING ERRCODE = '23505', CONSTRAINT = 'uq_custom_property_unique_value';
            END IF;
          END IF;
        END IF;
        RETURN NEW;
      END;
      $$ LANGUAGE plpgsql;
    `);
    await queryRunner.query(`
      CREATE TRIGGER trg_custom_property_unique_value
      BEFORE INSERT OR UPDATE OR DELETE ON custom_property_values
      FOR EACH ROW EXECUTE FUNCTION sync_custom_property_unique_value();
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP TRIGGER IF EXISTS trg_custom_property_unique_value ON custom_property_values`,
    );
    await queryRunner.query(
      `DROP FUNCTION IF EXISTS sync_custom_property_unique_value()`,
    );
    await queryRunner.query(
      `DROP TABLE IF EXISTS custom_property_unique_values`,
    );
  }
}
