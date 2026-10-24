import { Entity, Column, OneToMany, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { OrganizationUser } from './organization-user.entity';
import { Pipeline } from '../../pipelines/entities/pipeline.entity';

@Entity('organizations')
@Index('idx_organizations_name', ['name'])
export class Organization extends BaseEntity {
  @Column()
  name: string;

  @Column({ name: 'phone_number', nullable: true })
  phoneNumber: string;

  @Column({ nullable: true })
  website: string;

  @Column({ nullable: true })
  industry: string;

  @Column({ name: 'team_size', nullable: true })
  teamSize: string;

  @Column({ name: 'reporting_currency', type: 'varchar', length: 3, default: 'USD' })
  reportingCurrency: string;

  @Column({ name: 'rates_refreshed_at', type: 'timestamp', nullable: true })
  ratesRefreshedAt: Date | null;

  @OneToMany(() => OrganizationUser, (orgUser) => orgUser.organization, {
    cascade: true,
  })
  organizationUsers: OrganizationUser[];

  @OneToMany(() => Pipeline, (pipeline) => pipeline.organization, {
    cascade: true,
  })
  pipelines: Pipeline[];
}
