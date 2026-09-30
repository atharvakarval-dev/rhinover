import { Expose } from 'class-transformer';

export class CreateDealResponseDto {
    @Expose()
    message: string;
}
