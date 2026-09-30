import { Expose } from 'class-transformer';

export class SubmitDealResponseDto {
    @Expose()
    message: string;
}
