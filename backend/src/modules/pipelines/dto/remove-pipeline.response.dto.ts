import { Expose } from "class-transformer";

export class RemovePipelineResponseDto {
    @Expose()
    message: string;
}