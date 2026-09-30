import { Expose } from 'class-transformer';

export class CreateAssociationResponseDto {
    @Expose()
    message: string;
}
