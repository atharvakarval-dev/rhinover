import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';

@Entity('slack_channels')
@Index('idx_slack_channels_org_channel', ['organizationId', 'channelId'], { unique: true })
export class SlackChannel extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'channel_id' })
  channelId: string;

  @Column()
  name: string;

  @Column({ name: 'is_private', default: false })
  isPrivate: boolean;

  @Column({ name: 'is_member', default: false })
  isMember: boolean;

  @Column({ name: 'member_count', type: 'int', default: 0 })
  memberCount: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;
}
