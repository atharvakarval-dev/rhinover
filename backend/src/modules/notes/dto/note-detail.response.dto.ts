import { Expose } from 'class-transformer';

export class NoteDetailResponseDto {
  @Expose() id: number;
  @Expose() note: string;
  @Expose() isPinned: boolean;
  @Expose() tags: string[];
  @Expose() mentionUserIds: number[];
  @Expose() createdAt: Date;
  @Expose() updatedAt: Date;
}
