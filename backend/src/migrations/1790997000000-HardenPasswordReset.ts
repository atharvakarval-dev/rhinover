import { MigrationInterface, QueryRunner } from 'typeorm';

export class HardenPasswordReset1790997000000 implements MigrationInterface {
  async up(runner: QueryRunner) {
    await runner.query('ALTER TABLE users ADD COLUMN auth_version integer NOT NULL DEFAULT 0');
    await runner.query('ALTER TABLE user_otps ADD COLUMN failed_attempts integer NOT NULL DEFAULT 0');
    await runner.query("UPDATE user_otps SET is_used = true WHERE type = 'ForgotPassword' AND is_used = false");
    await runner.query('CREATE INDEX idx_user_otp_reset_lookup ON user_otps (user_id, type, created_at DESC)');
  }

  async down(runner: QueryRunner) {
    await runner.query('DROP INDEX idx_user_otp_reset_lookup');
    await runner.query('ALTER TABLE user_otps DROP COLUMN failed_attempts');
    await runner.query('ALTER TABLE users DROP COLUMN auth_version');
  }
}
