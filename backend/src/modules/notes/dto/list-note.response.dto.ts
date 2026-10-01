import { Expose, Type } from 'class-transformer';
import { NoteDetailResponseDto } from './note-detail.response.dto';

export class ListNoteResponseDto {
  @Expose()
  @Type(() => NoteDetailResponseDto)
  notes: NoteDetailResponseDto[];

  @Expose()
  total: number;
}
