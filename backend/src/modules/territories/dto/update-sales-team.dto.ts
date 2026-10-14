import { PartialType } from '@nestjs/mapped-types';
import { CreateSalesTeamDto } from './create-sales-team.dto';

export class UpdateSalesTeamDto extends PartialType(CreateSalesTeamDto) {}
