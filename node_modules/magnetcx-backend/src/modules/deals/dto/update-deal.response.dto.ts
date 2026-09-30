import { Expose } from 'class-transformer';

export class UpdateDealResponseDto {
    @Expose()
    message: string;
}
