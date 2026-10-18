import { IsInt, IsNotEmpty, IsString, IsEmail } from 'class-validator';

export class ProcessReplyDto {
  @IsInt()
  @IsNotEmpty()
  prospectId: number;

  @IsString()
  @IsNotEmpty()
  replyText: string;

  @IsEmail()
  @IsNotEmpty()
  fromEmail: string;
}
