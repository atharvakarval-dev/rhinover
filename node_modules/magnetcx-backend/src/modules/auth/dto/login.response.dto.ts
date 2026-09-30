import { Expose, Type } from 'class-transformer';

export class LoginResponseDto {
    @Expose()
    token: string;
}