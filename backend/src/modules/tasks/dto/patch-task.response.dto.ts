import { Expose } from "class-transformer";

export class PatchTaskResponseDto {
    @Expose()
    message: string;
}