import { IsString, IsNotEmpty, IsOptional, IsObject } from 'class-validator';

export class ExecuteActionDto {
  @IsString()
  @IsNotEmpty()
  action: 'create_task' | 'send_whatsapp' | 'update_lead' | 'add_timeline_note';

  @IsObject()
  @IsOptional()
  params?: Record<string, any>;
}
