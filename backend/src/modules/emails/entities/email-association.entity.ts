import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Email } from './email.entity';
import { TrackableType } from '../enums/trackable-type.enum';

@Entity('email_associations')
@Unique('uq_email_associations_email_id_trackable_id_trackable_type', [
  'emailId',
  'trackableId',
  'trackableType',
])
@Index('idx_email_associations_email_id', ['emailId'])
@Index('idx_email_associations_trackable_id_trackable_type', [
  'trackableId',
  'trackableType',
])
export class EmailAssociation extends BaseEntity {
  @Column({ name: 'email_id' })
  emailId: number;

  @Column({ name: 'trackable_id' })
  trackableId: number;

  @Column({ name: 'trackable_type', type: 'varchar' })
  trackableType: TrackableType;

  @ManyToOne(() => Email, (email) => email.emailAssociations, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'email_id' })
  email: Email;
}
