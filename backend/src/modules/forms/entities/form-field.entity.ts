import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Form } from './form.entity';
import { FormFieldType } from '../enums/form.enum';

@Entity('form_fields')
@Index('idx_form_fields_form_id', ['formId'])
export class FormField extends BaseEntity {
  @Column({ name: 'form_id' })
  formId: number;

  @Column({
    type: 'enum',
    enum: FormFieldType,
    default: FormFieldType.SHORT_TEXT,
  })
  type: FormFieldType;

  @Column({ length: 180 })
  label: string;

  @Column({ type: 'varchar', length: 240, nullable: true })
  placeholder: string | null;

  @Column({ type: 'boolean', default: false })
  required: boolean;

  @Column({ type: 'jsonb', nullable: true })
  options: string[] | null;

  @Column({ name: 'sequence_no', type: 'int', default: 0 })
  sequenceNo: number;

  @ManyToOne(() => Form, (form) => form.fields, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'form_id' })
  form: Form;
}
