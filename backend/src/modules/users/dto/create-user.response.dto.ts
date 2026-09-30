import { Expose } from 'class-transformer';

export class CreateUserResponseDto {
    @Expose()
    message: string;
}
