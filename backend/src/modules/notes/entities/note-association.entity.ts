import { Entity, Column, ManyToOne, JoinColumn, Unique, Index } from 'typeorm';
import { BaseEntity } from '../../../common/entities/base.entity';
import { Note } from './note.entity';
import { TrackableType } from '../enums/trackable-type.enum';

@Entity('note_associations')
@Unique('uq_note_associations_note_id_trackable_id_trackable_type', [
  'noteId',
  'trackableId',
  'trackableType',
])
@Index('idx_note_associations_note_id', ['noteId'])
@Index('idx_note_associations_trackable_id_trackable_type', [
  'trackableId',
  'trackableType',
])
export class NoteAssociation extends BaseEntity {
  @Column({ name: 'note_id' })
  noteId: number;

  @Column({ name: 'trackable_id' })
  trackableId: number;

  @Column({ name: 'trackable_type', type: 'varchar' })
  trackableType: TrackableType;

  @ManyToOne(() => Note, (note) => note.noteAssociations, {
    onDelete: 'CASCADE',
    orphanedRowAction: 'delete',
  })
  @JoinColumn({ name: 'note_id' })
  note: Note;
}
