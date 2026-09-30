import { Expose, Type } from 'class-transformer';

export class UpdatePipelineResponseDto {
    @Expose()
    message: string;
}