import { Expose } from 'class-transformer';

export class UpdatePipelineResponseDto {
  @Expose()
  message: string;
}
