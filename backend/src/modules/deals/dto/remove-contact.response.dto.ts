import { Expose } from 'class-transformer';

export class RemoveContactResponseDto {
    @Expose()
    message: string;
}
