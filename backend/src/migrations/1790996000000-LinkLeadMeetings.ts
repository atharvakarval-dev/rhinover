import { MigrationInterface, QueryRunner } from 'typeorm';

export class LinkLeadMeetings1790996000000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query('ALTER TABLE calendar_events ADD COLUMN lead_id integer REFERENCES leads(id) ON DELETE SET NULL');
    await runner.query('CREATE INDEX idx_calendar_lead_start ON calendar_events (organization_id, lead_id, starts_at)');
  }

  async down(runner: QueryRunner) {
    await runner.query('ALTER TABLE calendar_events DROP COLUMN lead_id');
  }
}
