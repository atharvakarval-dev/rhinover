import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { RoutingStrategy } from '../enums/routing-strategy.enum';

@Entity('territories')
@Index('idx_territories_org_id', ['organizationId'])
@Index('idx_territories_org_active', ['organizationId', 'isActive'])
export class Territory extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'jsonb', default: () => "'[]'" })
  countries: string[];

  @Column({ name: 'postal_codes', type: 'jsonb', default: () => "'[]'" })
  postalCodes: string[];

  @Column({ type: 'jsonb', default: () => "'[]'" })
  industries: string[];

  @Column({ name: 'manager_id', type: 'int', nullable: true })
  managerId: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'manager_id' })
  manager: User | null;

  @Column({ name: 'member_ids', type: 'jsonb', default: () => "'[]'" })
  memberIds: number[];

  @Column({
    name: 'routing_strategy',
    type: 'varchar',
    length: 50,
    default: RoutingStrategy.ROUND_ROBIN,
  })
  routingStrategy: RoutingStrategy;

  @Column({ name: 'last_assigned_index', default: 0 })
  lastAssignedIndex: number;

  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
