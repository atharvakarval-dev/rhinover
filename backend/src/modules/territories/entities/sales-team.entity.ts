import { Entity, Column, ManyToOne, OneToMany, JoinColumn, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { User } from '../../users/entities/user.entity';

@Entity('sales_teams')
@Index('idx_sales_teams_org_id', ['organizationId'])
@Index('idx_sales_teams_parent_id', ['parentTeamId'])
export class SalesTeam extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ length: 255 })
  name: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ name: 'parent_team_id', type: 'int', nullable: true })
  parentTeamId: number | null;

  @ManyToOne(() => SalesTeam, (team) => team.childTeams, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'parent_team_id' })
  parentTeam: SalesTeam | null;

  @OneToMany(() => SalesTeam, (team) => team.parentTeam)
  childTeams: SalesTeam[];

  @Column({ name: 'leader_id', type: 'int', nullable: true })
  leaderId: number | null;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'leader_id' })
  leader: User | null;

  @Column({ name: 'member_ids', type: 'jsonb', default: () => "'[]'" })
  memberIds: number[];
}
