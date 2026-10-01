import { IsString, MaxLength, MinLength } from 'class-validator';

export class CreateTaskQueueDto {
  @IsString()
  @MinLength(1)
  @MaxLength(80)
  name: string;
}
