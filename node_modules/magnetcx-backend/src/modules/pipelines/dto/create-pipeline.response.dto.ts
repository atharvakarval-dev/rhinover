import { Expose, Type } from 'class-transformer';

export class CreatePipelineResponseDto {
    @Expose()
    message: string;
}