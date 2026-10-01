import { IsObject } from 'class-validator';

export class SetCustomPropertyValuesDto {
  @IsObject()
  values: Record<string, unknown>;
}
