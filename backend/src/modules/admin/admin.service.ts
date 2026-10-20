import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, MoreThanOrEqual } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Organization } from '../organizations/entities/organization.entity';
import { OrganizationUser } from '../organizations/entities/organization-user.entity';
import { Subscription, SubscriptionPlan, SubscriptionStatus, BillingCycle } from '../billing/entities/subscription.entity';
import { PaymentOrder } from '../billing/entities/payment-order.entity';
import { BILLING_PLANS } from '../billing/billing.constants';
import { AdminQueryDto } from './dto/admin-query.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@Injectable()
export class AdminService {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepo: Repository<User>,
    @InjectRepository(Organization)
    private readonly orgRepo: Repository<Organization>,
    @InjectRepository(OrganizationUser)
    private readonly orgUserRepo: Repository<OrganizationUser>,
    @InjectRepository(Subscription)
    private readonly subscriptionRepo: Repository<Subscription>,
    @InjectRepository(PaymentOrder)
    private readonly orderRepo: Repository<PaymentOrder>,
  ) {}

  /**
   * Platform-wide high-level telemetry and metrics
   */
  async getOverview() {
    const totalUsers = await this.userRepo.count();
    const verifiedUsers = await this.userRepo.count({ where: { isVerified: true } });
    const activeUsers = await this.userRepo.count({ where: { isActive: true } });
    const totalOrganizations = await this.orgRepo.count();

    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const signupsLast7Days = await this.userRepo.count({
      where: { createdAt: MoreThanOrEqual(sevenDaysAgo) },
    });

    const signupsLast30Days = await this.userRepo.count({
      where: { createdAt: MoreThanOrEqual(thirtyDaysAgo) },
    });

    // Subscriptions breakdown
    const subscriptions = await this.subscriptionRepo.find();
    const planCounts: Record<string, number> = {
      FREE: 0,
      PRO: 0,
      GROWTH: 0,
      CUSTOM: 0,
    };
    const statusCounts: Record<string, number> = {
      ACTIVE: 0,
      TRIAL: 0,
      EXPIRED: 0,
      CANCELLED: 0,
    };

    let totalActivePaidSubscriptions = 0;
    const now = new Date();
    const sevenDaysLater = new Date();
    sevenDaysLater.setDate(sevenDaysLater.getDate() + 7);

    let expiringSoonCount = 0;

    for (const sub of subscriptions) {
      const p = sub.plan || 'FREE';
      planCounts[p] = (planCounts[p] || 0) + 1;

      const s = sub.status || 'ACTIVE';
      statusCounts[s] = (statusCounts[s] || 0) + 1;

      if ((p === 'PRO' || p === 'GROWTH' || p === 'CUSTOM') && s === 'ACTIVE') {
        totalActivePaidSubscriptions += 1;
      }

      if (sub.endDate && sub.endDate > now && sub.endDate <= sevenDaysLater) {
        expiringSoonCount += 1;
      }
    }

    // Default orgs that don't have explicit subscription row are on FREE plan
    const orgsWithSub = new Set(subscriptions.map((s) => s.organizationId));
    const implicitFreeOrgs = Math.max(0, totalOrganizations - orgsWithSub.size);
    planCounts.FREE += implicitFreeOrgs;
    statusCounts.ACTIVE += implicitFreeOrgs;

    // Payments telemetry
    const orders = await this.orderRepo.find();
    let totalRevenuePaise = 0;
    let successfulOrdersCount = 0;
    let pendingOrdersCount = 0;

    for (const o of orders) {
      if (o.status === 'SUCCESS') {
        successfulOrdersCount += 1;
        totalRevenuePaise += Number(o.amountPaise || 0);
      } else if (o.status === 'PENDING') {
        pendingOrdersCount += 1;
      }
    }

    const totalRevenueRupees = (totalRevenuePaise / 100).toFixed(2);

    return {
      users: {
        total: totalUsers,
        verified: verifiedUsers,
        unverified: totalUsers - verifiedUsers,
        active: activeUsers,
        inactive: totalUsers - activeUsers,
        signupsLast7Days,
        signupsLast30Days,
      },
      organizations: {
        total: totalOrganizations,
      },
      subscriptions: {
        total: subscriptions.length + implicitFreeOrgs,
        paidActive: totalActivePaidSubscriptions,
        expiringSoon: expiringSoonCount,
        byPlan: planCounts,
        byStatus: statusCounts,
      },
      financials: {
        totalRevenueRupees,
        totalOrders: orders.length,
        successfulOrders: successfulOrdersCount,
        pendingOrders: pendingOrdersCount,
      },
    };
  }

  /**
   * Search and filter all registered users with their assigned workspaces and subscription details
   */
  async getUsers(query: AdminQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    const qb = this.userRepo
      .createQueryBuilder('u')
      .leftJoinAndSelect('u.organizationUsers', 'ou')
      .leftJoinAndSelect('ou.organization', 'org')
      .orderBy('u.createdAt', query.sortOrder === 'ASC' ? 'ASC' : 'DESC');

    if (query.search) {
      const s = `%${query.search.trim()}%`;
      qb.andWhere(
        '(u.firstName ILIKE :s OR u.lastName ILIKE :s OR u.email ILIKE :s OR u.mobileNumber ILIKE :s OR org.name ILIKE :s)',
        { s },
      );
    }

    if (query.isVerified !== undefined && query.isVerified !== 'ALL') {
      const isV = query.isVerified === 'true';
      qb.andWhere('u.isVerified = :isV', { isV });
    }

    if (query.isActive !== undefined && query.isActive !== 'ALL') {
      const isA = query.isActive === 'true';
      qb.andWhere('u.isActive = :isA', { isA });
    }

    // Fetch matching users count & paginated users
    const [rawUsers, total] = await qb.skip(skip).take(limit).getManyAndCount();

    // Collect all organization IDs to query subscriptions in bulk
    const orgIds = new Set<number>();
    for (const u of rawUsers) {
      for (const ou of u.organizationUsers || []) {
        if (ou.organizationId) {
          orgIds.add(ou.organizationId);
        }
      }
    }

    let subMap = new Map<number, Subscription>();
    if (orgIds.size > 0) {
      const subs = await this.subscriptionRepo
        .createQueryBuilder('sub')
        .where('sub.organizationId IN (:...ids)', { ids: Array.from(orgIds) })
        .getMany();
      for (const s of subs) {
        subMap.set(s.organizationId, s);
      }
    }

    // Format rich user items
    const users = rawUsers.map((u) => {
      const organizations = (u.organizationUsers || []).map((ou) => {
        const sub = ou.organizationId ? subMap.get(ou.organizationId) : undefined;
        return {
          id: ou.organization?.id || ou.organizationId,
          name: ou.organization?.name || 'Untitled Workspace',
          industry: ou.organization?.industry || null,
          teamSize: ou.organization?.teamSize || null,
          role: ou.role || 'Member',
          isDefault: ou.isDefault || false,
          subscription: sub
            ? {
                plan: sub.plan,
                status: sub.status,
                billingCycle: sub.billingCycle,
                amountRupees: sub.amountRupees,
                startDate: sub.startDate,
                endDate: sub.endDate,
                maxUsers: sub.maxUsers,
                maxPipelines: sub.maxPipelines,
              }
            : {
                plan: 'FREE',
                status: 'ACTIVE',
                billingCycle: 'MONTHLY',
                amountRupees: '0.00',
                startDate: ou.organization?.createdAt || u.createdAt,
                endDate: null,
                maxUsers: 1,
                maxPipelines: 1,
              },
        };
      });

      // Primary subscription info
      const defaultOrg = organizations.find((o) => o.isDefault) || organizations[0];
      const primaryPlan = defaultOrg?.subscription?.plan || 'FREE';
      const primaryStatus = defaultOrg?.subscription?.status || 'ACTIVE';

      return {
        id: u.id,
        email: u.email,
        firstName: u.firstName,
        lastName: u.lastName,
        fullName: `${u.firstName || ''} ${u.lastName || ''}`.trim() || 'Anonymous User',
        countryCode: u.countryCode || '+91',
        mobileNumber: u.mobileNumber,
        isVerified: u.isVerified,
        isActive: u.isActive,
        createdAt: u.createdAt,
        updatedAt: u.updatedAt,
        primaryOrganization: defaultOrg?.name || 'No Organization',
        primaryPlan,
        primaryStatus,
        organizations,
      };
    });

    // Optional post-filter by plan or subscription status
    let filteredUsers = users;
    if (query.plan && query.plan !== 'ALL') {
      filteredUsers = filteredUsers.filter(
        (u) => u.primaryPlan.toUpperCase() === query.plan?.toUpperCase(),
      );
    }
    if (query.status && query.status !== 'ALL') {
      filteredUsers = filteredUsers.filter(
        (u) => u.primaryStatus.toUpperCase() === query.status?.toUpperCase(),
      );
    }

    return {
      users: filteredUsers,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Search and list all customer organizations/workspaces with active members and subscriptions
   */
  async getOrganizations(query: AdminQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    const qb = this.orgRepo
      .createQueryBuilder('org')
      .leftJoinAndSelect('org.organizationUsers', 'ou')
      .leftJoinAndSelect('ou.user', 'u')
      .leftJoinAndSelect('org.pipelines', 'p')
      .orderBy('org.createdAt', query.sortOrder === 'ASC' ? 'ASC' : 'DESC');

    if (query.search) {
      const s = `%${query.search.trim()}%`;
      qb.andWhere(
        '(org.name ILIKE :s OR org.industry ILIKE :s OR u.email ILIKE :s OR u.firstName ILIKE :s OR u.lastName ILIKE :s)',
        { s },
      );
    }

    const [rawOrgs, total] = await qb.skip(skip).take(limit).getManyAndCount();

    const orgIds = rawOrgs.map((o) => o.id);
    let subMap = new Map<number, Subscription>();
    if (orgIds.length > 0) {
      const subs = await this.subscriptionRepo
        .createQueryBuilder('sub')
        .where('sub.organizationId IN (:...ids)', { ids: orgIds })
        .getMany();
      for (const s of subs) {
        subMap.set(s.organizationId, s);
      }
    }

    const organizations = rawOrgs.map((org) => {
      const sub = subMap.get(org.id);
      const members = org.organizationUsers || [];
      const adminMember =
        members.find(
          (m) => String(m.role).toLowerCase() === 'admin',
        ) || members[0];

      return {
        id: org.id,
        name: org.name,
        phoneNumber: org.phoneNumber,
        website: org.website,
        industry: org.industry,
        teamSize: org.teamSize,
        createdAt: org.createdAt,
        membersCount: members.length,
        pipelinesCount: (org.pipelines || []).length,
        owner: adminMember?.user
          ? {
              id: adminMember.user.id,
              name: `${adminMember.user.firstName || ''} ${adminMember.user.lastName || ''}`.trim(),
              email: adminMember.user.email,
              mobileNumber: adminMember.user.mobileNumber,
            }
          : null,
        subscription: sub
          ? {
              id: sub.id,
              plan: sub.plan,
              status: sub.status,
              billingCycle: sub.billingCycle,
              amountRupees: sub.amountRupees,
              startDate: sub.startDate,
              endDate: sub.endDate,
              maxUsers: sub.maxUsers,
              maxPipelines: sub.maxPipelines,
              lastPaymentUtr: sub.lastPaymentUtr,
              lastOrderId: sub.lastOrderId,
            }
          : {
              id: 0,
              plan: 'FREE',
              status: 'ACTIVE',
              billingCycle: 'MONTHLY',
              amountRupees: '0.00',
              startDate: org.createdAt,
              endDate: null,
              maxUsers: 1,
              maxPipelines: 1,
              lastPaymentUtr: null,
              lastOrderId: null,
            },
      };
    });

    return {
      organizations,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * List all payment orders across the entire platform
   */
  async getPayments(query: AdminQueryDto) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.max(1, Math.min(100, Number(query.limit) || 25));
    const skip = (page - 1) * limit;

    const qb = this.orderRepo
      .createQueryBuilder('order')
      .orderBy('order.createdAt', 'DESC');

    if (query.search) {
      const s = `%${query.search.trim()}%`;
      qb.andWhere('(order.orderId ILIKE :s OR order.utr ILIKE :s)', { s });
    }

    if (query.status && query.status !== 'ALL') {
      qb.andWhere('order.status = :status', { status: query.status.toUpperCase() });
    }

    const [rawOrders, total] = await qb.skip(skip).take(limit).getManyAndCount();

    // Fetch orgs & users for the orders
    const orgIds = Array.from(new Set(rawOrders.map((o) => o.organizationId).filter(Boolean)));
    const userIds = Array.from(new Set(rawOrders.map((o) => o.userId).filter(Boolean)));

    let orgMap = new Map<number, Organization>();
    if (orgIds.length > 0) {
      const orgs = await this.orgRepo.findByIds(orgIds);
      for (const o of orgs) orgMap.set(o.id, o);
    }

    let userMap = new Map<number, User>();
    if (userIds.length > 0) {
      const users = await this.userRepo.findByIds(userIds);
      for (const u of users) userMap.set(u.id, u);
    }

    const orders = rawOrders.map((o) => {
      const org = orgMap.get(o.organizationId);
      const user = o.userId ? userMap.get(o.userId) : undefined;

      return {
        id: o.id,
        orderId: o.orderId,
        organizationId: o.organizationId,
        organizationName: org?.name || `Org #${o.organizationId}`,
        userId: o.userId,
        userName: user ? `${user.firstName} ${user.lastName || ''}`.trim() : 'Customer',
        userEmail: user?.email || null,
        plan: o.plan,
        billingCycle: o.billingCycle,
        amountRupees: o.amountRupees,
        currency: o.currency || 'INR',
        status: o.status,
        utr: o.utr,
        paymentGateway: o.paymentGateway,
        verifiedAt: o.verifiedAt,
        createdAt: o.createdAt,
      };
    });

    return {
      orders,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Toggle active / inactive status of a user
   */
  async toggleUserActive(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found.');

    user.isActive = !user.isActive;
    await this.userRepo.save(user);

    return {
      message: `User account is now ${user.isActive ? 'active' : 'deactivated'}.`,
      isActive: user.isActive,
    };
  }

  /**
   * Manually verify a user's email address (for users stuck with OTP delivery)
   */
  async verifyUserEmail(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found.');

    user.isVerified = true;
    user.isActive = true;
    await this.userRepo.save(user);

    return {
      message: `Email verified successfully for ${user.email}. User can now log in.`,
      isVerified: true,
      isActive: true,
    };
  }

  /**
   * Manually update or grant subscription plan & limits to an organization
   */
  async updateOrganizationSubscription(
    organizationId: number,
    dto: UpdateSubscriptionDto,
  ) {
    const org = await this.orgRepo.findOne({ where: { id: organizationId } });
    if (!org) throw new NotFoundException('Organization not found.');

    let sub = await this.subscriptionRepo.findOne({
      where: { organizationId },
    });

    const planConfig = BILLING_PLANS[dto.plan] || BILLING_PLANS.FREE;

    if (!sub) {
      sub = this.subscriptionRepo.create({
        organizationId,
        plan: dto.plan as SubscriptionPlan,
        billingCycle: (dto.billingCycle || 'MONTHLY') as BillingCycle,
        status: (dto.status || 'ACTIVE') as SubscriptionStatus,
        amountRupees: dto.amountRupees || planConfig.pricing.monthly.rupees,
        amountPaise: (dto.billingCycle === 'YEARLY'
          ? planConfig.pricing.yearly.paise
          : planConfig.pricing.monthly.paise) || 0,
        maxUsers: dto.maxUsers || planConfig.limits.maxUsers,
        maxPipelines: dto.maxPipelines || planConfig.limits.maxPipelines,
        features: planConfig.features,
        startDate: new Date(),
        endDate: dto.endDate ? new Date(dto.endDate) : null,
      });
    } else {
      sub.plan = dto.plan as SubscriptionPlan;
      if (dto.status) sub.status = dto.status as SubscriptionStatus;
      if (dto.billingCycle) sub.billingCycle = dto.billingCycle as BillingCycle;
      if (dto.amountRupees !== undefined) sub.amountRupees = dto.amountRupees;
      if (dto.maxUsers !== undefined) sub.maxUsers = dto.maxUsers;
      if (dto.maxPipelines !== undefined) sub.maxPipelines = dto.maxPipelines;
      if (dto.endDate !== undefined) {
        sub.endDate = dto.endDate ? new Date(dto.endDate) : null;
      }
      sub.features = planConfig.features;
    }

    const saved = await this.subscriptionRepo.save(sub);
    return {
      message: `Organization subscription has been updated to ${saved.plan}.`,
      subscription: saved,
    };
  }

  /**
   * Manually verify a payment order (e.g. offline bank transfer or manual UPI payment)
   * and automatically upgrade the customer's organization subscription
   */
  async verifyPaymentOrder(orderId: string) {
    const order = await this.orderRepo.findOne({ where: { orderId } });
    if (!order) throw new NotFoundException('Payment order not found.');

    order.status = 'SUCCESS';
    order.verifiedAt = new Date();
    await this.orderRepo.save(order);

    // Apply upgrade to the organization's subscription
    const planConfig = BILLING_PLANS[order.plan] || BILLING_PLANS.PRO;
    let sub = await this.subscriptionRepo.findOne({
      where: { organizationId: order.organizationId },
    });

    const startDate = new Date();
    const endDate = new Date(startDate);
    if (order.billingCycle === 'YEARLY') {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    if (!sub) {
      sub = this.subscriptionRepo.create({
        organizationId: order.organizationId,
        plan: order.plan,
        billingCycle: order.billingCycle,
        status: 'ACTIVE',
        amountRupees: order.amountRupees,
        amountPaise: order.amountPaise,
        maxUsers: planConfig.limits.maxUsers,
        maxPipelines: planConfig.limits.maxPipelines,
        features: planConfig.features,
        startDate,
        endDate,
        lastPaymentUtr: order.utr || order.orderId,
        lastOrderId: order.orderId,
      });
    } else {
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
      sub.lastPaymentUtr = order.utr || order.orderId;
      sub.lastOrderId = order.orderId;
    }

    await this.subscriptionRepo.save(sub);

    return {
      message: `Payment order ${orderId} has been verified and subscription activated.`,
      order,
      subscription: sub,
    };
  }
}
