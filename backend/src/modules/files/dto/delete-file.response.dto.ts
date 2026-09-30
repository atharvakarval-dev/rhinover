import { Expose } from 'class-transformer';

export class DeleteFileResponseDto {
    @Expose()
    message: string;
}
