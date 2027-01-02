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

class PipelineDto {
  @Expose()
  id: number;

  @Expose()
  name: string;

  @Expose()
  @Type(() => StageDto)
  stages: StageDto[];
}

export class SearchPipelineResponseDto {
  @Expose()
  @Type(() => PipelineDto)
  pipelines: PipelineDto[];
}
