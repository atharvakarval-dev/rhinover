import { Expose } from 'class-transformer';

export class NoteDetailResponseDto {
  @Expose() id: number;
  @Expose() note: string;
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
}
