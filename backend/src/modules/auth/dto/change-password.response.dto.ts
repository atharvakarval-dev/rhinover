import { Expose } from 'class-transformer';

export class ChangePasswordResponseDto {
    @Expose()
    message: string;
}