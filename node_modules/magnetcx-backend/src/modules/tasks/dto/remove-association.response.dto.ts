import { Expose } from 'class-transformer';

export class RemoveAssociationResponseDto {
    @Expose()
    message: string;
}
