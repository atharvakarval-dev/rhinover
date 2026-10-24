import { IsBoolean, IsOptional, IsString } from 'class-validator';

export class UpdateSlackConfigDto {
  @IsOptional()
  @IsString()
  defaultChannelId?: string;

  @IsOptional()
  @IsString()
  defaultChannelName?: string;

  @IsOptional()
  @IsBoolean()
  notificationsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyOnDealWon?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyOnDealLost?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyOnLeadCreated?: boolean;

  @IsOptional()
  @IsBoolean()
  notifyOnMeetingScheduled?: boolean;
}
