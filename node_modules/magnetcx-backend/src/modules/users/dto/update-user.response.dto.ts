import { Expose } from 'class-transformer';

export class UpdateUserResponseDto {
    @Expose()
    message: string;
}
