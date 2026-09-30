import { Expose } from 'class-transformer';

export class CreateTaskResponseDto {
    @Expose()
    message: string;
}
