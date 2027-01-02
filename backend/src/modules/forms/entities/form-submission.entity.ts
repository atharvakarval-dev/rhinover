import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Form } from './form.entity';

@Entity('form_submissions')
@Index('idx_form_submissions_form_id', ['formId'])
@Index('idx_form_submissions_organization_id', ['organizationId'])
export class FormSubmission extends BaseEntity {
  @Column({ name: 'form_id' })
  formId: number;

  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ type: 'jsonb' })
  data: Record<string, any>;

  @Column({ name: 'lead_id', type: 'int', nullable: true })
  leadId: number | null;

  @Column({ name: 'source_ip', type: 'varchar', length: 64, nullable: true })
  sourceIp: string | null;

  @Column({ name: 'user_agent', type: 'text', nullable: true })
  userAgent: string | null;

  @ManyToOne(() => Form, (form) => form.submissions, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'form_id' })
  form: Form;
}
