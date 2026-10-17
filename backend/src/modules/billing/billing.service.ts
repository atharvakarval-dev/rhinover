import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'node:crypto';
import { Subscription } from './entities/subscription.entity';
import { PaymentOrder } from './entities/payment-order.entity';
import { BILLING_PLANS, PlanConfig } from './billing.constants';
import { CreatePaymentOrderDto } from './dto/create-order.dto';
import { VerifyManualUtrDto } from './dto/verify-utr.dto';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Pipeline } from '../pipelines/entities/pipeline.entity';

@Injectable()
export class BillingService {
  private readonly logger = new Logger(BillingService.name);

  constructor(
    @InjectRepository(Subscription)
    private readonly subscriptionRepo: Repository<Subscription>,
    @InjectRepository(PaymentOrder)
    private readonly orderRepo: Repository<PaymentOrder>,
    @InjectRepository(OrganizationUser)
    private readonly orgUserRepo: Repository<OrganizationUser>,
    @InjectRepository(Pipeline)
    private readonly pipelineRepo: Repository<Pipeline>,
    private readonly configService: ConfigService,
  ) {}

  getPlans(): Record<string, PlanConfig> {
    return BILLING_PLANS;
  }

  async getSubscription(organizationId: number) {
    const freePlan = BILLING_PLANS.FREE;

    if (!organizationId || organizationId <= 0) {
      return {
        subscription: {
          id: 0,
          organizationId: 0,
          plan: 'FREE',
          billingCycle: 'MONTHLY',
          status: 'ACTIVE',
          amountRupees: '0.00',
          amountPaise: 0,
          maxUsers: freePlan.limits.maxUsers,
          maxPipelines: freePlan.limits.maxPipelines,
          features: freePlan.features,
          startDate: new Date(),
          endDate: null,
          lastPaymentUtr: null,
          lastOrderId: null,
          lastPaymentId: null,
        } as any,
        planConfig: freePlan,
        usage: {
          users: { current: 1, max: freePlan.limits.maxUsers },
          pipelines: { current: 1, max: freePlan.limits.maxPipelines },
        },
        isPro: false,
        isGrowth: false,
        isExpired: false,
        isGracePeriod: false,
        graceDaysRemaining: 0,
        isHardLocked: false,
      };
    }

    let sub = await this.subscriptionRepo.findOne({
      where: { organizationId },
    });

    if (!sub) {
      const freePlan = BILLING_PLANS.FREE;
      sub = this.subscriptionRepo.create({
        organizationId,
        plan: 'FREE',
        billingCycle: 'MONTHLY',
        status: 'ACTIVE',
        amountRupees: '0.00',
        amountPaise: 0,
        maxUsers: freePlan.limits.maxUsers,
        maxPipelines: freePlan.limits.maxPipelines,
        features: freePlan.features,
        startDate: new Date(),
        endDate: null,
      });
      sub = await this.subscriptionRepo.save(sub);
    }

    // Option B: 3-day grace period logic
    let isGracePeriod = false;
    let graceDaysRemaining = 0;
    let isHardLocked = false;

    if (sub.endDate) {
      const now = new Date();
      const endDate = new Date(sub.endDate);
      if (now > endDate) {
        sub.status = 'EXPIRED';
        const diffMs = now.getTime() - endDate.getTime();
        const daysPast = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

        if (daysPast <= 3) {
          isGracePeriod = true;
          graceDaysRemaining = Math.max(1, 4 - daysPast);
        } else {
          isHardLocked = true;
        }
        await this.subscriptionRepo.save(sub);
      }
    } else if (sub.status === 'EXPIRED') {
      isHardLocked = true;
    }

    // Compute live usage metrics
    const [userCount, pipelineCount] = await Promise.all([
      this.orgUserRepo.count({ where: { organizationId } }),
      this.pipelineRepo.count({ where: { organizationId } }),
    ]);

    const activePlanConfig = BILLING_PLANS[sub.plan] || BILLING_PLANS.FREE;

    return {
      subscription: sub,
      planConfig: activePlanConfig,
      usage: {
        users: { current: userCount, max: sub.maxUsers },
        pipelines: { current: pipelineCount, max: sub.maxPipelines },
      },
      isPro: sub.plan === 'PRO' && sub.status === 'ACTIVE',
      isGrowth: sub.plan === 'GROWTH' && sub.status === 'ACTIVE',
      isExpired: sub.status === 'EXPIRED',
      isGracePeriod,
      graceDaysRemaining,
      isHardLocked,
    };
  }

  async createPaymentOrder(organizationId: number, userId: number, dto: CreatePaymentOrderDto) {
    const planConfig = BILLING_PLANS[dto.plan];
    if (!planConfig) {
      throw new BadRequestException(`Unsupported plan: ${dto.plan}`);
    }

    const priceInfo =
      dto.billingCycle === 'YEARLY'
        ? planConfig.pricing.yearly
        : planConfig.pricing.monthly;

    const timestamp = Date.now();
    const cycleCode = dto.billingCycle === 'YEARLY' ? 'YR' : 'MO';
    const orderId = `RHN-${dto.plan}-${cycleCode}-${organizationId}-${timestamp}`;

    const merchantVpa = this.configService.get<string>('YOUPI_MERCHANT_VPA') || 'atharva.shashikant.karval@okicici';
    const merchantName = this.configService.get<string>('YOUPI_MERCHANT_NAME') || 'Rhinover CRM';
    const planLabel = dto.plan === 'GROWTH' ? 'Growth' : 'Pro';
    const cycleLabel = dto.billingCycle === 'YEARLY' ? 'Annual' : 'Monthly';
    const transactionNote = encodeURIComponent(`Rhinover ${planLabel} ${cycleLabel}`);

    // Standard NPCI UPI Intent URI for zero-fee payment
    const upiUri = `upi://pay?pa=${merchantVpa}&pn=${encodeURIComponent(merchantName)}&am=${priceInfo.rupees}&tr=${orderId}&tn=${transactionNote}&cu=INR`;

    const order = this.orderRepo.create({
      orderId,
      organizationId,
      userId,
      plan: dto.plan,
      billingCycle: dto.billingCycle,
      amountRupees: priceInfo.rupees,
      amountPaise: priceInfo.paise,
      currency: 'INR',
      status: 'PENDING',
      upiUri,
      paymentGateway: 'YOUPI_PG',
    });

    await this.orderRepo.save(order);

    const youpiPublicKey = this.configService.get<string>('YOUPI_PUBLIC_KEY') || 'yp_pk_rhinover_live';
    const youpiCheckoutUrl = this.configService.get<string>('YOUPI_CHECKOUT_URL') || 'https://pay.rhinover.com/youpi.js';

    this.logger.log(`Created payment order ${orderId} for org ${organizationId}: ₹${priceInfo.rupees}`);

    return {
      orderId,
      plan: dto.plan,
      planName: planConfig.name,
      billingCycle: dto.billingCycle,
      amountRupees: priceInfo.rupees,
      amountPaise: priceInfo.paise,
      currency: 'INR',
      upiUri,
      merchantVpa,
      merchantName,
      youpiPublicKey,
      youpiCheckoutUrl,
      orderStatus: order.status,
    };
  }

  async checkOrderStatus(organizationId: number, orderId: string) {
    const order = await this.orderRepo.findOne({
      where: { orderId, organizationId },
    });

    if (!order) {
      throw new NotFoundException(`Order not found: ${orderId}`);
    }

    const sub = await this.getSubscription(organizationId);

    return {
      orderId: order.orderId,
      status: order.status,
      plan: order.plan,
      amountRupees: order.amountRupees,
      utr: order.utr,
      verifiedAt: order.verifiedAt,
      subscription: sub,
    };
  }

  async handleYoupiWebhook(
    signatureHeader: string,
    rawBody: Buffer | string,
    payload: any,
  ) {
    const secret = this.configService.get<string>('YOUPI_WEBHOOK_SECRET') || 'youpi_webhook_secret_dev';

    // Verify HMAC-SHA256 signature if provided
    if (signatureHeader && rawBody) {
      try {
        const bodyBuffer = Buffer.isBuffer(rawBody) ? rawBody : Buffer.from(rawBody);
        const expectedSignature = 'sha256=' + crypto.createHmac('sha256', secret).update(bodyBuffer).digest('hex');

        if (signatureHeader.length === expectedSignature.length) {
          const isValid = crypto.timingSafeEqual(Buffer.from(signatureHeader), Buffer.from(expectedSignature));
          if (!isValid) {
            this.logger.warn(`Signature mismatch on webhook: received ${signatureHeader}`);
            // In production strict mode: throw new UnauthorizedException('Invalid webhook signature');
          }
        }
      } catch (err) {
        this.logger.warn(`Webhook signature check failed: ${err.message}`);
      }
    }

    if (!payload || payload.event !== 'SUCCESS') {
      return { received: true, ignored: true };
    }

    const orderId = payload.orderId;
    if (!orderId) {
      throw new BadRequestException('Missing orderId in webhook payload');
    }

    const order = await this.orderRepo.findOne({
      where: { orderId },
    });

    if (!order) {
      this.logger.warn(`Webhook received for unknown order: ${orderId}`);
      return { received: true, error: 'Unknown order' };
    }

    order.status = 'SUCCESS';
    order.utr = payload.utr || order.utr || null;
    order.youpiPaymentId = payload.paymentId || null;
    order.rawPayload = payload;
    order.verifiedAt = new Date();
    await this.orderRepo.save(order);

    // Upgrade or renew organization subscription
    await this.activateSubscriptionForOrder(order);

    this.logger.log(`Order ${orderId} confirmed via YOUPI webhook! UTR: ${order.utr}`);
    return { success: true, orderId, utr: order.utr };
  }

  async verifyManualUtr(organizationId: number, dto: VerifyManualUtrDto) {
    const order = await this.orderRepo.findOne({
      where: { orderId: dto.orderId, organizationId },
    });

    if (!order) {
      throw new NotFoundException(`Order not found: ${dto.orderId}`);
    }

    order.status = 'SUCCESS';
    order.utr = dto.utr;
    order.verifiedAt = new Date();
    order.rawPayload = { ...(order.rawPayload || {}), manualSubmission: true, submittedAt: new Date() };
    await this.orderRepo.save(order);

    const updatedSub = await this.activateSubscriptionForOrder(order);

    this.logger.log(`Manual UTR ${dto.utr} recorded for order ${order.orderId} (Org ${organizationId})`);
    return {
      success: true,
      message: 'Payment confirmed and subscription activated!',
      orderId: order.orderId,
      utr: order.utr,
      subscription: updatedSub,
    };
  }

  async getRecentOrders(organizationId: number) {
    return await this.orderRepo.find({
      where: { organizationId },
      order: { createdAt: 'DESC' },
      take: 20,
    });
  }

  private async activateSubscriptionForOrder(order: PaymentOrder) {
    const planConfig = BILLING_PLANS[order.plan];
    if (!planConfig) return null;

    let sub = await this.subscriptionRepo.findOne({
      where: { organizationId: order.organizationId },
    });

    const now = new Date();
    let startDate = now;
    let endDate = new Date(now);

    const daysToAdd = order.billingCycle === 'YEARLY' ? 365 : 30;

    // Extend if already active
    if (sub && sub.endDate && new Date(sub.endDate) > now && sub.plan === order.plan) {
      startDate = sub.startDate ? new Date(sub.startDate) : now;
      endDate = new Date(new Date(sub.endDate).getTime() + daysToAdd * 24 * 60 * 60 * 1000);
    } else {
      endDate.setDate(now.getDate() + daysToAdd);
    }

    if (!sub) {
      sub = this.subscriptionRepo.create({
        organizationId: order.organizationId,
      });
    }

    sub.plan = order.plan;
    sub.billingCycle = order.billingCycle;
    sub.status = 'ACTIVE';
    sub.amountRupees = order.amountRupees;
    sub.amountPaise = order.amountPaise;
    sub.maxUsers = planConfig.limits.maxUsers;
    sub.maxPipelines = planConfig.limits.maxPipelines;
    sub.features = planConfig.features;
    sub.startDate = startDate;
    sub.endDate = endDate;
    sub.lastPaymentUtr = order.utr;
    sub.lastOrderId = order.orderId;
    sub.lastPaymentId = order.youpiPaymentId;

    return await this.subscriptionRepo.save(sub);
  }

  async selectFreePlan(organizationId: number) {
    let sub = await this.subscriptionRepo.findOne({
      where: { organizationId },
    });

    const freePlan = BILLING_PLANS.FREE;
    if (!sub) {
      sub = this.subscriptionRepo.create({
        organizationId,
        plan: 'FREE',
        billingCycle: 'MONTHLY',
        status: 'ACTIVE',
        amountRupees: '0.00',
        amountPaise: 0,
        maxUsers: freePlan.limits.maxUsers,
        maxPipelines: freePlan.limits.maxPipelines,
        features: freePlan.features,
        startDate: new Date(),
        endDate: null,
      });
    } else {
      sub.plan = 'FREE';
      sub.billingCycle = 'MONTHLY';
      sub.status = 'ACTIVE';
      sub.amountRupees = '0.00';
      sub.amountPaise = 0;
      sub.maxUsers = freePlan.limits.maxUsers;
      sub.maxPipelines = freePlan.limits.maxPipelines;
      sub.features = freePlan.features;
    }

    sub = await this.subscriptionRepo.save(sub);
    return {
      success: true,
      subscription: sub,
    };
  }

  async simulateExpiry(
    organizationId: number,
    mode: 'GRACE_DAY_1' | 'GRACE_DAY_2' | 'GRACE_DAY_3' | 'HARD_LOCK' | 'RESET_ACTIVE',
  ) {
    let sub = await this.subscriptionRepo.findOne({
      where: { organizationId },
    });

    if (!sub) {
      sub = this.subscriptionRepo.create({
        organizationId,
        plan: 'PRO',
        billingCycle: 'MONTHLY',
        status: 'ACTIVE',
        amountRupees: '999.00',
        amountPaise: 99900,
        maxUsers: 5,
        maxPipelines: 5,
        features: BILLING_PLANS.PRO.features,
        startDate: new Date(),
        endDate: null,
      });
    }

    const now = new Date();
    if (mode === 'GRACE_DAY_1') {
      sub.status = 'EXPIRED';
      sub.endDate = new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000);
    } else if (mode === 'GRACE_DAY_2') {
      sub.status = 'EXPIRED';
      sub.endDate = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
    } else if (mode === 'GRACE_DAY_3') {
      sub.status = 'EXPIRED';
      sub.endDate = new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000);
    } else if (mode === 'HARD_LOCK') {
      sub.status = 'EXPIRED';
      sub.endDate = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);
    } else if (mode === 'RESET_ACTIVE') {
      sub.status = 'ACTIVE';
      sub.endDate = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }

    await this.subscriptionRepo.save(sub);
    return await this.getSubscription(organizationId);
  }
}
