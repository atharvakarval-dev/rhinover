import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class ConnectFacebookPageDto {
  @IsString()
  @IsNotEmpty()
  pageId: string;

  @IsString()
  @IsNotEmpty()
  pageName: string;

  @IsString()
  @IsNotEmpty()
  accessToken: string;

  @IsString()
  @IsOptional()
  category?: string;

  @IsBoolean()
  @IsOptional()
  enabled?: boolean;
}
