import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Query,
  Param,
  ParseIntPipe,
  UseGuards,
  Redirect,
} from '@nestjs/common';
import { Public } from '../../common/decorators/public.decorator';
import { plainToInstance } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { EmailAccountService } from './email-account.service';
import { RegisterSmtpAccountDto } from './dto/register-smtp-account.dto';
import { RegisterSmtpAccountResponseDto } from './dto/register-smtp-account.response.dto';
import { ListEmailAccountResponseDto } from './dto/list-email-account.response.dto';
import { ProviderResponseDto } from './dto/provider.response.dto';
import { EmailOAuthCallbackDto } from './dto/email-oauth-callback.dto';

@Controller('email-accounts')
@UseGuards(JwtAuthGuard)
export class EmailAccountController {
  constructor(private readonly emailAccountService: EmailAccountService) {}

  @Get()
  async findAll() {
    const response = await this.emailAccountService.findAll();
    return plainToInstance(ListEmailAccountResponseDto, response);
  }

  @Get('auth-url/:provider')
  async getAuthUrl(@Param('provider') provider: string) {
    const response = await this.emailAccountService.getAuthUrl(provider);
    return plainToInstance(ProviderResponseDto, response);
  }

  @Get('connect/:provider')
  @Redirect()
  async connectProvider(@Param('provider') provider: string) {
    const { authUrl } = await this.emailAccountService.getAuthUrl(provider);
    return { url: authUrl };
  }

  @Get(':email/provider')
  async provider(@Param('email') email: string) {
    const response = await this.emailAccountService.provider(email);
    return plainToInstance(ProviderResponseDto, response);
  }

  @Post('register-smtp')
  async registerSmtpAccount(@Body() body: RegisterSmtpAccountDto) {
    const response = await this.emailAccountService.registerSmtpAccount(body);
    return plainToInstance(RegisterSmtpAccountResponseDto, response);
  }

  @Post(':id/test')
  async testConnection(@Param('id', ParseIntPipe) id: number) {
    return this.emailAccountService.testConnection(id);
  }

  @Delete(':id')
  async remove(@Param('id', ParseIntPipe) id: number) {
    return this.emailAccountService.remove(id);
  }

  @Get('auth/:provider/callback')
  @Public()
  @Redirect()
  async handleEmailOAuthCallback(
    @Param('provider') provider: string,
    @Query() query: EmailOAuthCallbackDto,
  ) {
    return this.emailAccountService.processEmailOAuthCallback(provider, query);
  }

  @Get(':provider/callback')
  @Public()
  @Redirect()
  async handleEmailOAuthCallbackAlias(
    @Param('provider') provider: string,
    @Query() query: EmailOAuthCallbackDto,
  ) {
    return this.emailAccountService.processEmailOAuthCallback(provider, query);
  }
}

