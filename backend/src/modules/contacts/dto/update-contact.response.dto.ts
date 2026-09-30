import { Expose } from 'class-transformer';

export class UpdateContactResponseDto {
    @Expose()
    message: string;
}