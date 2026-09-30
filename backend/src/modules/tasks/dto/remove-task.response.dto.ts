import { Expose } from 'class-transformer';

export class RemoveTaskResponseDto {
    @Expose()
    message: string;
}
