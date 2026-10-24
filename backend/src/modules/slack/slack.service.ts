import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { SlackInstallation } from './entities/slack-installation.entity';
import { SlackChannel } from './entities/slack-channel.entity';
import { UpdateSlackConfigDto } from './dto/update-slack-config.dto';

export interface SlackConnectionStatus {
  configured: boolean;
  connected: boolean;
  teamId?: string | null;
  workspace?: string | null;
  defaultChannelId?: string | null;
  defaultChannelName?: string | null;
  notificationsEnabled: boolean;
  notifyOnDealWon: boolean;
  notifyOnDealLost: boolean;
  notifyOnLeadCreated: boolean;
  notifyOnMeetingScheduled: boolean;
}

@Injectable()
export class SlackService {
  private readonly logger = new Logger(SlackService.name);

  constructor(
    @InjectRepository(SlackInstallation)
    private readonly installRepo: Repository<SlackInstallation>,
    @InjectRepository(SlackChannel)
    private readonly channelRepo: Repository<SlackChannel>,
    private readonly configService: ConfigService,
  ) {}

  /**
   * Determine if Slack app credentials are configured in environment
   */
  isConfigured(): boolean {
    const clientId = this.configService.get<string>('SLACK_CLIENT_ID');
    const clientSecret = this.configService.get<string>('SLACK_CLIENT_SECRET');
    return Boolean(clientId && clientSecret);
  }

  /**
   * Generate OAuth URL for workspace installation
   */
  getAuthUrl(organizationId: number): { url: string } {
    const clientId = this.configService.get<string>('SLACK_CLIENT_ID') || 'mock-slack-client-id';
    const scopes = [
      'chat:write',
      'chat:write.public',
      'channels:read',
      'channels:join',
      'groups:read',
      'incoming-webhook',
      'users:read',
      'users:read.email',
    ].join(',');

    const redirectUri =
      this.configService.get<string>('SLACK_REDIRECT_URI') ||
      'http://localhost:3000/settings/integrations';

    const state = Buffer.from(JSON.stringify({ organizationId })).toString('base64');
    const url = `https://slack.com/oauth/v2/authorize?client_id=${clientId}&scope=${encodeURIComponent(
      scopes,
    )}&state=${encodeURIComponent(state)}&redirect_uri=${encodeURIComponent(redirectUri)}`;

    return { url };
  }

  /**
   * Exchange OAuth code for bot tokens and team metadata
   */
  async handleOAuthCallback(
    code: string,
    organizationId: number,
    redirectUri?: string,
  ): Promise<{ success: boolean; teamName: string }> {
    const clientId = this.configService.get<string>('SLACK_CLIENT_ID');
    const clientSecret = this.configService.get<string>('SLACK_CLIENT_SECRET');

    if (!clientId || !clientSecret) {
      // Mock / Local dev fallback
      this.logger.warn('Slack credentials not set; creating demo installation');
      const mockInstall = await this.saveInstallation(organizationId, {
        teamId: 'T_DEMO_WORKSPACE',
        teamName: 'Rhinover Demo Workspace',
        botUserId: 'U_BOT_RHINOVER',
        botAccessToken: 'xoxb-mock-demo-token',
        scope: 'chat:write,channels:read,incoming-webhook',
        incomingWebhookUrl: null,
      });
      await this.seedDemoChannels(organizationId);
      return { success: true, teamName: mockInstall.teamName };
    }

    const tokenUrl = 'https://slack.com/api/oauth.v2.access';
    const params = new URLSearchParams({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: redirectUri || this.configService.get<string>('SLACK_REDIRECT_URI') || '',
    });

    const response = await fetch(tokenUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: params.toString(),
    });

    const data = await response.json();
    if (!data.ok) {
      throw new Error(`Slack OAuth error: ${data.error || 'Failed to exchange code'}`);
    }

    const team = data.team || {};
    const install = await this.saveInstallation(organizationId, {
      teamId: team.id,
      teamName: team.name || 'Slack Workspace',
      botUserId: data.bot_user_id || null,
      botAccessToken: data.access_token,
      userAccessToken: data.authed_user?.access_token || null,
      scope: data.scope || '',
      incomingWebhookUrl: data.incoming_webhook?.url || null,
      defaultChannelId: data.incoming_webhook?.channel_id || null,
      defaultChannelName: data.incoming_webhook?.channel || null,
    });

    try {
      await this.syncChannels(organizationId);
    } catch (err: any) {
      this.logger.warn(`Initial channel sync failed: ${err.message}`);
    }

    return { success: true, teamName: install.teamName };
  }

  /**
   * Get current Slack connection status
   */
  async getStatus(organizationId: number): Promise<SlackConnectionStatus> {
    const install = await this.installRepo.findOne({ where: { organizationId } });

    if (!install) {
      return {
        configured: this.isConfigured(),
        connected: false,
        notificationsEnabled: true,
        notifyOnDealWon: true,
        notifyOnDealLost: false,
        notifyOnLeadCreated: true,
        notifyOnMeetingScheduled: true,
      };
    }

    return {
      configured: true,
      connected: true,
      teamId: install.teamId,
      workspace: install.teamName,
      defaultChannelId: install.defaultChannelId,
      defaultChannelName: install.defaultChannelName,
      notificationsEnabled: install.notificationsEnabled,
      notifyOnDealWon: install.notifyOnDealWon,
      notifyOnDealLost: install.notifyOnDealLost,
      notifyOnLeadCreated: install.notifyOnLeadCreated,
      notifyOnMeetingScheduled: install.notifyOnMeetingScheduled,
    };
  }

  /**
   * Get synced channels for organization
   */
  async getChannels(organizationId: number): Promise<SlackChannel[]> {
    return this.channelRepo.find({
      where: { organizationId },
      order: { name: 'ASC' },
    });
  }

  /**
   * Sync channels from Slack API
   */
  async syncChannels(organizationId: number): Promise<SlackChannel[]> {
    const install = await this.installRepo.findOne({ where: { organizationId } });
    if (!install) {
      throw new NotFoundException('Slack is not connected');
    }

    if (install.botAccessToken.startsWith('xoxb-mock')) {
      return this.seedDemoChannels(organizationId);
    }

    const response = await fetch(
      'https://slack.com/api/conversations.list?types=public_channel,private_channel&limit=200',
      {
        headers: { Authorization: `Bearer ${install.botAccessToken}` },
      },
    );

    const data = await response.json();
    if (!data.ok) {
      throw new Error(`Slack API error: ${data.error}`);
    }

    const fetchedChannels: any[] = data.channels || [];
    const results: SlackChannel[] = [];

    for (const ch of fetchedChannels) {
      let entity = await this.channelRepo.findOne({
        where: { organizationId, channelId: ch.id },
      });

      if (!entity) {
        entity = this.channelRepo.create({
          organizationId,
          channelId: ch.id,
        });
      }

      entity.name = ch.name;
      entity.isPrivate = Boolean(ch.is_private);
      entity.isMember = Boolean(ch.is_member);
      entity.memberCount = ch.num_members || 0;

      results.push(await this.channelRepo.save(entity));
    }

    return results;
  }

  /**
   * Bot joins a specified channel
   */
  async joinChannel(organizationId: number, channelId: string): Promise<{ success: boolean }> {
    const install = await this.installRepo.findOne({ where: { organizationId } });
    if (!install) {
      throw new NotFoundException('Slack is not connected');
    }

    if (!install.botAccessToken.startsWith('xoxb-mock')) {
      const response = await fetch('https://slack.com/api/conversations.join', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${install.botAccessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ channel: channelId }),
      });

      const data = await response.json();
      if (!data.ok) {
        throw new Error(`Slack join channel error: ${data.error}`);
      }
    }

    await this.channelRepo.update(
      { organizationId, channelId },
      { isMember: true },
    );

    return { success: true };
  }

  /**
   * Update notification settings & default channel
   */
  async updateConfig(
    organizationId: number,
    dto: UpdateSlackConfigDto,
  ): Promise<SlackInstallation> {
    const install = await this.installRepo.findOne({ where: { organizationId } });
    if (!install) {
      throw new NotFoundException('Slack is not connected');
    }

    if (dto.defaultChannelId !== undefined) {
      install.defaultChannelId = dto.defaultChannelId;
    }
    if (dto.defaultChannelName !== undefined) {
      install.defaultChannelName = dto.defaultChannelName;
    }
    if (dto.notificationsEnabled !== undefined) {
      install.notificationsEnabled = dto.notificationsEnabled;
    }
    if (dto.notifyOnDealWon !== undefined) {
      install.notifyOnDealWon = dto.notifyOnDealWon;
    }
    if (dto.notifyOnDealLost !== undefined) {
      install.notifyOnDealLost = dto.notifyOnDealLost;
    }
    if (dto.notifyOnLeadCreated !== undefined) {
      install.notifyOnLeadCreated = dto.notifyOnLeadCreated;
    }
    if (dto.notifyOnMeetingScheduled !== undefined) {
      install.notifyOnMeetingScheduled = dto.notifyOnMeetingScheduled;
    }

    return this.installRepo.save(install);
  }

  /**
   * Send a message to Slack
   */
  async sendNotification(
    organizationId: number,
    payload: { text: string; channelId?: string; blocks?: any[] },
  ): Promise<{ success: boolean }> {
    const install = await this.installRepo.findOne({ where: { organizationId } });
    if (!install || !install.notificationsEnabled) {
      return { success: false };
    }

    const channel = payload.channelId || install.defaultChannelId;

    if (install.botAccessToken.startsWith('xoxb-mock')) {
      this.logger.log(`[Slack Mock Post] To #${channel || 'default'}: ${payload.text}`);
      return { success: true };
    }

    if (install.incomingWebhookUrl && !payload.channelId) {
      await fetch(install.incomingWebhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: payload.text,
          blocks: payload.blocks,
        }),
      });
      return { success: true };
    }

    if (!channel) {
      this.logger.warn('No target channel or webhook configured for Slack post');
      return { success: false };
    }

    const response = await fetch('https://slack.com/api/chat.postMessage', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${install.botAccessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        channel,
        text: payload.text,
        blocks: payload.blocks,
      }),
    });

    const data = await response.json();
    return { success: Boolean(data.ok) };
  }

  /**
   * Send test verification notification
   */
  async sendTestMessage(organizationId: number): Promise<{ success: boolean; message: string }> {
    const res = await this.sendNotification(organizationId, {
      text: '🦏 Test message from Rhinover CRM',
      blocks: [
        {
          type: 'header',
          text: {
            type: 'plain_text',
            text: '🦏 Rhinover CRM Connected!',
            emoji: true,
          },
        },
        {
          type: 'section',
          text: {
            type: 'mrkdwn',
            text: 'Your Slack workspace has been successfully connected to *Rhinover*. Automated event notifications will be posted here when deals close, high-priority leads arrive, and meetings are scheduled.',
          },
        },
        {
          type: 'context',
          elements: [
            {
              type: 'mrkdwn',
              text: `Delivered at *${new Date().toLocaleTimeString()}*`,
            },
          ],
        },
      ],
    });

    return {
      success: res.success,
      message: res.success ? 'Test message delivered to Slack!' : 'Failed to deliver test message',
    };
  }

  /**
   * Disconnect Slack workspace
   */
  async disconnect(organizationId: number): Promise<{ success: boolean }> {
    await this.channelRepo.delete({ organizationId });
    await this.installRepo.delete({ organizationId });
    return { success: true };
  }

  private async saveInstallation(
    organizationId: number,
    data: Partial<SlackInstallation>,
  ): Promise<SlackInstallation> {
    let install = await this.installRepo.findOne({ where: { organizationId } });
    if (!install) {
      install = this.installRepo.create({ organizationId });
    }

    Object.assign(install, data);
    return this.installRepo.save(install);
  }

  private async seedDemoChannels(organizationId: number): Promise<SlackChannel[]> {
    const demoChannels = [
      { channelId: 'C_SALES_ALERTS', name: 'sales-alerts', isPrivate: false, isMember: true, memberCount: 14 },
      { channelId: 'C_LEADS_INBOUND', name: 'leads-inbound', isPrivate: false, isMember: true, memberCount: 9 },
      { channelId: 'C_GENERAL', name: 'general', isPrivate: false, isMember: true, memberCount: 32 },
    ];

    const results: SlackChannel[] = [];
    for (const d of demoChannels) {
      let ch = await this.channelRepo.findOne({
        where: { organizationId, channelId: d.channelId },
      });
      if (!ch) {
        ch = this.channelRepo.create({
          organizationId,
          ...d,
        });
      } else {
        Object.assign(ch, d);
      }
      results.push(await this.channelRepo.save(ch));
    }

    // Set default channel if none set
    const install = await this.installRepo.findOne({ where: { organizationId } });
    if (install && !install.defaultChannelId) {
      install.defaultChannelId = 'C_SALES_ALERTS';
      install.defaultChannelName = 'sales-alerts';
      await this.installRepo.save(install);
    }

    return results;
  }
}
