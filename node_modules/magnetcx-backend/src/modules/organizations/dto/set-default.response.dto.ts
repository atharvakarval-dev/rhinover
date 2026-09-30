import { Expose } from 'class-transformer';

export class SetDefaultResponseDto {
    @Expose()
    message: string;
}