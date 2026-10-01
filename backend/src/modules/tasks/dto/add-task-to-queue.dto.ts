import { Type } from 'class-transformer';
import { IsInt, IsPositive } from 'class-validator';

export class AddTaskToQueueDto {
  @Type(() => Number)
  @IsInt()
  @IsPositive()
  taskId: number;
}
