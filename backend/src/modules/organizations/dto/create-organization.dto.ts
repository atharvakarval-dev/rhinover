import { Matches } from 'class-validator';
import { PHONE, WEBSITE, TEAM_SIZE } from '../../../common/input-patterns';
import { IsString, MinLength, IsOptional } from 'class-validator';

export class CreateOrganizationDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsOptional()
  @IsString()
  @Matches(PHONE, { message: 'Invalid phoneNumber' })
  phoneNumber?: string;

  @IsOptional()
  @IsString()
  @Matches(WEBSITE, { message: 'Invalid website' })
  website?: string;

  @IsOptional()
  @IsString()
  industry?: string;

  @IsOptional()
  @IsString()
  @Matches(TEAM_SIZE, { message: 'Invalid teamSize' })
  teamSize?: string;
}
