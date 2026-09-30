import { Expose } from 'class-transformer';

export class AssignContactResponseDto {
    @Expose()
    message: string;
}
