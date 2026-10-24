import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { EnrichmentService, EnrichmentQueue } from './enrichment.service';

@Controller('enrichment')
@UseGuards(JwtAuthGuard)
export class EnrichmentController {
  constructor(
    private readonly enrichmentService: EnrichmentService,
    private readonly cls: ClsService,
  ) {}

  private getOrganizationId(): number {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return user.organizationId;
  }

  @Get('queue')
  async getQueue(@Query('limit') limit?: string): Promise<EnrichmentQueue> {
    const parsedLimit = limit ? parseInt(limit, 10) : 20;
    return this.enrichmentService.getQueue(this.getOrganizationId(), parsedLimit);
  }

  @Post('companies/:id')
  async enrichCompany(@Param('id', ParseIntPipe) id: number) {
    return this.enrichmentService.enrichCompany(this.getOrganizationId(), id);
  }

  @Post('contacts/:id')
  async enrichContact(@Param('id', ParseIntPipe) id: number) {
    return this.enrichmentService.enrichContact(this.getOrganizationId(), id);
  }

  @Post('run-pending')
  async runPending() {
    return this.enrichmentService.runPending(this.getOrganizationId());
  }
}
