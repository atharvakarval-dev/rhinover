import { Expose } from 'class-transformer';
import { Entity, Column, ManyToOne, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';
import { RoutingStrategy } from '../enums/routing-strategy.enum';

@Entity('territories')
@Index('idx_territories_org_id', ['organizationId'])
@Index('idx_territories_org_active', ['organizationId', 'isActive'])
export class Territory extends BaseEntity {
  @Expose()
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Expose()
  @Column({ length: 255 })
  name: string;

  @Expose()
  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Expose()
  @Column({ type: 'jsonb', default: () => "'[]'" })
  countries: string[];

  @Expose()
  @Column({ name: 'postal_codes', type: 'jsonb', default: () => "'[]'" })
  postalCodes: string[];

  @Expose()
  @Column({ type: 'jsonb', default: () => "'[]'" })
  industries: string[];

  @Expose()
  @Column({ name: 'manager_id', type: 'int', nullable: true })
  managerId: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'manager_id' })
  manager: User | null;

  @Expose()
  @Column({ name: 'member_ids', type: 'jsonb', default: () => "'[]'" })
  memberIds: number[];

  @Expose()
  @Column({
    name: 'routing_strategy',
    type: 'varchar',
    length: 50,
    default: RoutingStrategy.ROUND_ROBIN,
  })
  routingStrategy: RoutingStrategy;

  @Expose()
  @Column({ name: 'last_assigned_index', default: 0 })
  lastAssignedIndex: number;

  @Expose()
  @Column({ name: 'is_active', default: true })
  isActive: boolean;
}
