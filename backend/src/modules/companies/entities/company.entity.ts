import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { DealCompany } from 'src/modules/deals/entities/deal-company.entity';
import { Contact } from 'src/modules/contacts/entities/contact.entity';

@Entity('companies')
@Index('idx_companies_organization_id', ['organizationId'])
@Index('idx_companies_organization_id_name', ['organizationId', 'name'])
@Index('idx_companies_owner_id', ['ownerId'])
export class Company extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column()
  name: string;

  @Column()
  domain: string;

  @Column({ nullable: true })
  industry: string;

  @Column({ nullable: true })
  city: string;

  @Column({ nullable: true })
  state: string;

  @Column({ nullable: true })
  country: string;

  // Firmographic & Segmentation
  @Column({ name: 'employee_size', nullable: true })
  employeeSize: string;

  @Column({ name: 'target_segment', nullable: true })
  targetSegment: string;

  @Column({ name: 'account_tier', nullable: true })
  accountTier: string;

  // Strategy
  @Column({ name: 'account_status', nullable: true })
  accountStatus: string;

  @Column({ name: 'primary_use_case', nullable: true })
  primaryUseCase: string;

  @Column({ name: 'primary_pain', type: 'text', nullable: true })
  primaryPain: string;

  @Column({ name: 'strategic_logo', default: false })
  strategicLogo: boolean;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'owner_id' })
  ownerId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  @OneToMany(() => DealCompany, (dealCompany) => dealCompany.company)
  dealCompanies: DealCompany[];

  @OneToMany(() => Contact, (contact) => contact.company)
  contacts: Contact[];
}
