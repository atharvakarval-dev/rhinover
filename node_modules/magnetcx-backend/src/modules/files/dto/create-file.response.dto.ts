import { Expose } from "class-transformer";

export class CreateFileResponseDto {
    @Expose()
    id: number;

    @Expose()
    originalName: string;

    @Expose()
    message: string;
}