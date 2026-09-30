import { Expose } from "class-transformer";

export class UpdateTaskResponseDto {
    @Expose()
    message: string;
}