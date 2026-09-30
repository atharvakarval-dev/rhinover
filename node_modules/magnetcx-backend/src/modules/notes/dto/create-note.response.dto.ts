import { Expose } from 'class-transformer';

export class CreateNoteResponseDto {
    @Expose()
    message: string;
}
