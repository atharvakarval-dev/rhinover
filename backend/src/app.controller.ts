import { Controller, Get, Param, Req, Redirect } from '@nestjs/common';
import { Public } from './common/decorators/public.decorator';
import { AppService } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('health')
  @Public()
  getHealth() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  @Get('auth/:provider/callback')
  @Public()
  @Redirect()
  handleAuthCallback(
    @Param('provider') provider: string,
    @Req() req: any,
  ) {
    const query = new URLSearchParams(req.query).toString();
    return {
      url: `/api/email-accounts/auth/${provider}/callback${query ? `?${query}` : ''}`,
      statusCode: 307,
    };
  }
}
