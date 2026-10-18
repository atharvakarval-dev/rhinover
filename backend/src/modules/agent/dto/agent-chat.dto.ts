import { IsNotEmpty, IsString } from 'class-validator';

export class AgentChatDto {
  @IsNotEmpty()
  @IsString()
  message: string;
}
