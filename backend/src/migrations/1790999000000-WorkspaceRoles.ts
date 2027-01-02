import { MigrationInterface, QueryRunner } from 'typeorm';

export class WorkspaceRoles1790999000000 implements MigrationInterface {
  async up(q: QueryRunner) {
    await q.query(`CREATE TABLE workspace_roles (
      id serial PRIMARY KEY, organization_id integer NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
      name varchar(80) NOT NULL, description text NOT NULL DEFAULT '', access jsonb NOT NULL,
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now(),
      CONSTRAINT uq_workspace_role_org_id UNIQUE (organization_id, id)
    )`);
    await q.query('CREATE UNIQUE INDEX uq_workspace_role_name ON workspace_roles (organization_id, lower(name))');
    await q.query('ALTER TABLE organizations_users ADD COLUMN custom_role_id integer');
    await q.query('ALTER TABLE organizations_users ADD CONSTRAINT fk_workspace_role_membership FOREIGN KEY (organization_id, custom_role_id) REFERENCES workspace_roles(organization_id, id) ON DELETE RESTRICT');
    await q.query("ALTER TABLE organizations_users ADD CONSTRAINT ck_workspace_role_membership CHECK ((custom_role_id IS NULL AND role NOT LIKE 'custom:%') OR (custom_role_id IS NOT NULL AND role = 'custom:' || custom_role_id::text))");
    await q.query('CREATE INDEX idx_member_custom_role ON organizations_users (organization_id, custom_role_id)');
  }
  async down(q: QueryRunner) {
    await q.query("UPDATE organizations_users SET role = 'Member', custom_role_id = NULL WHERE custom_role_id IS NOT NULL");
    await q.query('ALTER TABLE organizations_users DROP COLUMN custom_role_id');
    await q.query('DROP TABLE workspace_roles');
  }
}
