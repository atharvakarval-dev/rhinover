import { Expose } from 'class-transformer';

export class CreatePipelineResponseDto {
  @Expose()
  message: string;
}
