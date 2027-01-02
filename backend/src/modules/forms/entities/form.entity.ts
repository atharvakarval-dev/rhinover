import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
  DeleteDateColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { FormField } from './form-field.entity';
import { FormSubmission } from './form-submission.entity';
import { FormLogoPlacement, FormStatus } from '../enums/form.enum';

@Entity('forms')
@Index('idx_forms_organization_id', ['organizationId'])
@Index('idx_forms_slug', ['slug'], { unique: true })
@Index('idx_forms_organization_id_status', ['organizationId', 'status'])
export class Form extends BaseEntity {
  @DeleteDateColumn({ name: 'deleted_at', nullable: true })
  deletedAt: Date | null;

  @Column({ length: 180 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ length: 120, unique: true })
  slug: string;

  @Column({
    type: 'enum',
    enum: FormStatus,
    default: FormStatus.DRAFT,
  })
  status: FormStatus;

  @Column({ name: 'brand_color', length: 20, default: '#032125' })
  brandColor: string;

  @Column({ name: 'brand_foreground_color', length: 20, default: '#ffffff' })
  brandForegroundColor: string;

  @Column({ name: 'background_color', length: 20, default: '#ffffff' })
  backgroundColor: string;

  @Column({ name: 'logo_url', type: 'text', nullable: true })
  logoUrl: string | null;

  @Column({
    name: 'logo_placement',
    type: 'enum',
    enum: FormLogoPlacement,
    default: FormLogoPlacement.AUTO,
  })
  logoPlacement: FormLogoPlacement;

  @Column({ name: 'logo_meta', type: 'jsonb', nullable: true })
  logoMeta: Record<string, any> | null;

  @Column({ name: 'create_lead_on_submit', type: 'boolean', default: true })
  createLeadOnSubmit: boolean;

  @Column({ name: 'submission_count', type: 'int', default: 0 })
  submissionCount: number;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => FormField, (field) => field.form, {
    cascade: true,
  })
  fields: FormField[];

  @OneToMany(() => FormSubmission, (submission) => submission.form)
  submissions: FormSubmission[];
}
