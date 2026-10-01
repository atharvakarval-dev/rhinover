import { Column, Entity, Index, JoinColumn, ManyToOne, Unique } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from '../../organizations/entities/organization.entity';
import { User } from '../../users/entities/user.entity';
import { Note } from './note.entity';

@Entity('note_mentions')
@Unique('uq_note_mentions_org_note_user', [
  'organizationId',
  'noteId',
  'userId',
])
@Index('idx_note_mentions_org_user', ['organizationId', 'userId'])
export class NoteMention extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ name: 'note_id' })
  noteId: number;

  @Column({ name: 'user_id' })
  userId: number;

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'organization_id',
    foreignKeyConstraintName: 'FK_note_mentions_organization',
  })
  organization: Organization;

  @ManyToOne(() => Note, (note) => note.mentions, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'note_id',
    foreignKeyConstraintName: 'FK_note_mentions_note',
  })
  note: Note;

  @ManyToOne(() => User, { onDelete: 'CASCADE' })
  @JoinColumn({
    name: 'user_id',
    foreignKeyConstraintName: 'FK_note_mentions_user',
  })
  user: User;
}
