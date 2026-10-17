import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Headers,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  BadRequestException,
} from '@nestjs/common';
import type { Request } from 'express';
import { ClsService } from 'nestjs-cls';
import { BillingService } from './billing.service';
import { CreatePaymentOrderDto } from './dto/create-order.dto';
import { VerifyManualUtrDto } from './dto/verify-utr.dto';
import { Auth } from '../../common/enums/auth.enum';
import { CurrentUserContext } from '../../common/interfaces/current-user-context.interface';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { Public } from '../../common/decorators/public.decorator';

@Controller('billing')
export class BillingController {
  constructor(
    private readonly billingService: BillingService,
    private readonly cls: ClsService,
  ) {}

  private getOrgId(): number {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return currentUser?.organizationId || -1;
  }

  private getUserId(): number {
    const currentUser = this.cls.get<CurrentUserContext>(Auth.CURRENT_USER);
    return currentUser?.id || -1;
  }

  @Public()
  @Get('plans')
  getPlans() {
    return this.billingService.getPlans();
  }

  @Get('current')
  @UseGuards(JwtAuthGuard)
  async getCurrentSubscription() {
    return await this.billingService.getSubscription(this.getOrgId());
  }

  @Post('create-order')
  @UseGuards(JwtAuthGuard)
  async createPaymentOrder(@Body() dto: CreatePaymentOrderDto) {
    const orgId = this.getOrgId();
    if (!orgId || orgId <= 0) {
      throw new BadRequestException('Please complete organization registration first.');
    }
    return await this.billingService.createPaymentOrder(
      orgId,
      this.getUserId(),
      dto,
    );
  }

  @Post('select-free')
  @UseGuards(JwtAuthGuard)
  async selectFreePlan() {
    const orgId = this.getOrgId();
    if (!orgId || orgId <= 0) {
      throw new BadRequestException('Please complete organization registration first.');
    }
    return await this.billingService.selectFreePlan(orgId);
  }

  @Post('simulate-expiry')
  @UseGuards(JwtAuthGuard)
  async simulateExpiry(@Body() body: { mode: 'GRACE_DAY_1' | 'GRACE_DAY_2' | 'GRACE_DAY_3' | 'HARD_LOCK' | 'RESET_ACTIVE' }) {
    return await this.billingService.simulateExpiry(this.getOrgId(), body.mode);
  }

  @Get('order/:orderId')
  @UseGuards(JwtAuthGuard)
  async checkOrderStatus(@Param('orderId') orderId: string) {
    return await this.billingService.checkOrderStatus(this.getOrgId(), orderId);
  }

  @Post('verify-utr')
  @UseGuards(JwtAuthGuard)
  async verifyManualUtr(@Body() dto: VerifyManualUtrDto) {
    return await this.billingService.verifyManualUtr(this.getOrgId(), dto);
  }

  @Get('orders')
  @UseGuards(JwtAuthGuard)
  async getRecentOrders() {
    return await this.billingService.getRecentOrders(this.getOrgId());
  }

  @Public()
  @Post('youpi-webhook')
  @HttpCode(HttpStatus.OK)
  async youpiWebhook(
    @Headers('x-gateway-signature') signature: string,
    @Body() payload: Record<string, any>,
    @Req() req: Request,
  ) {
    const rawBody = (req as any).rawBody || JSON.stringify(payload);
    return await this.billingService.handleYoupiWebhook(
      signature || '',
      rawBody,
      payload,
    );
  }
}
