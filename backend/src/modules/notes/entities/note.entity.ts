import {
  Entity,
  Column,
  Index,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Organization } from 'src/modules/organizations/entities/organization.entity';
import { NoteAssociation } from './note-association.entity';
import { User } from 'src/modules/users/entities/user.entity';
import { NoteMention } from './note-mention.entity';

@Entity('notes')
@Index('idx_notes_organization_id', ['organizationId'])
@Index('idx_notes_org_pinned_created', [
  'organizationId',
  'isPinned',
  'createdAt',
])
export class Note extends BaseEntity {
  @Column({ name: 'organization_id' })
  organizationId: number;

  @Column({ type: 'text' })
  note: string;

  @Column({ name: 'is_pinned', default: false })
  isPinned: boolean;

  @Column({ type: 'text', array: true, default: () => "'{}'" })
  tags: string[];

  @ManyToOne(() => Organization, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'organization_id' })
  organization: Organization;

  @OneToMany(() => NoteAssociation, (association) => association.note, {
    cascade: true,
  })
  noteAssociations: NoteAssociation[];

  @OneToMany(() => NoteMention, (mention) => mention.note, { cascade: true })
  mentions: NoteMention[];

  @ManyToOne(() => User, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'created_by' })
  createdByUser: User;
}
