import { Expose, Type } from 'class-transformer';

class StageDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  sequenceNo: number;

  @Expose()
  probability: number;

  @Expose()
  maxDwellHours: number | null;
}

export class PipelineResponseDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  @Type(() => StageDto)
  stages: StageDto[];

  @Expose()
  createdAt: Date;

  @Expose()
  updatedAt: Date;
}
