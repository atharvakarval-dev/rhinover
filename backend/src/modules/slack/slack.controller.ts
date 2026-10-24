import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  UseGuards,
} from '@nestjs/common';
import { ClsService } from 'nestjs-cls';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { SlackService } from './slack.service';
import { UpdateSlackConfigDto } from './dto/update-slack-config.dto';

@Controller('slack')
@UseGuards(JwtAuthGuard)
export class SlackController {
  constructor(
    private readonly slackService: SlackService,
    private readonly cls: ClsService,
  ) {}

  private getOrganizationId(): number {
    const user = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return user.organizationId;
  }

  @Get('auth-url')
  getAuthUrl() {
    return this.slackService.getAuthUrl(this.getOrganizationId());
  }

  @Post('oauth/exchange')
  async exchangeCode(@Body() body: { code: string; redirectUri?: string }) {
    return this.slackService.handleOAuthCallback(
      body.code,
      this.getOrganizationId(),
      body.redirectUri,
    );
  }

  @Get('status')
  async getStatus() {
    return this.slackService.getStatus(this.getOrganizationId());
  }

  @Get('channels')
  async getChannels() {
    return this.slackService.getChannels(this.getOrganizationId());
  }

  @Post('channels/sync')
  async syncChannels() {
    return this.slackService.syncChannels(this.getOrganizationId());
  }

  @Post('channels/:id/join')
  async joinChannel(@Param('id') channelId: string) {
    return this.slackService.joinChannel(this.getOrganizationId(), channelId);
  }

  @Put('config')
  async updateConfig(@Body() dto: UpdateSlackConfigDto) {
    return this.slackService.updateConfig(this.getOrganizationId(), dto);
  }

  @Post('test-message')
  async sendTestMessage() {
    return this.slackService.sendTestMessage(this.getOrganizationId());
  }

  @Delete('disconnect')
  async disconnect() {
    return this.slackService.disconnect(this.getOrganizationId());
  }
}
