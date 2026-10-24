import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('slack_installations')
@Index('idx_slack_installations_organization_id', ['organizationId'], { unique: true })
@Index('idx_slack_installations_team_id', ['teamId'])
export class SlackInstallation extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'team_id' })
  teamId: string;

  @Column({ name: 'team_name' })
  teamName: string;

  @Column({ name: 'bot_user_id', nullable: true })
  botUserId: string;

  @Column({ name: 'bot_access_token' })
  botAccessToken: string;

  @Column({ name: 'user_access_token', nullable: true })
  userAccessToken: string | null;

  @Column({ default: '' })
  scope: string;

  @Column({ name: 'incoming_webhook_url', nullable: true })
  incomingWebhookUrl: string | null;

  @Column({ name: 'default_channel_id', nullable: true })
  defaultChannelId: string | null;

  @Column({ name: 'default_channel_name', nullable: true })
  defaultChannelName: string | null;

  @Column({ name: 'notifications_enabled', default: true })
  notificationsEnabled: boolean;

  @Column({ name: 'notify_on_deal_won', default: true })
  notifyOnDealWon: boolean;

  @Column({ name: 'notify_on_deal_lost', default: false })
  notifyOnDealLost: boolean;

  @Column({ name: 'notify_on_lead_created', default: true })
  notifyOnLeadCreated: boolean;

  @Column({ name: 'notify_on_meeting_scheduled', default: true })
  notifyOnMeetingScheduled: boolean;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
