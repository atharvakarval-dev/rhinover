import {
  Controller,
  Get,
  Put,
  Query,
  Param,
  Body,
  UseGuards,
  ParseIntPipe,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { AdminGuard } from './guards/admin.guard';
import { AdminService } from './admin.service';
import { AdminQueryDto } from './dto/admin-query.dto';
import { UpdateSubscriptionDto } from './dto/update-subscription.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, AdminGuard)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('check-access')
  checkAccess() {
    return { canAccessAdmin: true };
  }

  @Get('overview')
  getOverview() {
    return this.adminService.getOverview();
  }

  @Get('users')
  getUsers(@Query() query: AdminQueryDto) {
    return this.adminService.getUsers(query);
  }

  @Get('organizations')
  getOrganizations(@Query() query: AdminQueryDto) {
    return this.adminService.getOrganizations(query);
  }

  @Get('payments')
  getPayments(@Query() query: AdminQueryDto) {
    return this.adminService.getPayments(query);
  }

  @Put('users/:id/toggle-active')
  toggleUserActive(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.toggleUserActive(id);
  }

  @Put('users/:id/verify-email')
  verifyUserEmail(@Param('id', ParseIntPipe) id: number) {
    return this.adminService.verifyUserEmail(id);
  }

  @Put('organizations/:id/subscription')
  updateOrganizationSubscription(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: UpdateSubscriptionDto,
  ) {
    return this.adminService.updateOrganizationSubscription(id, body);
  }

  @Put('payments/:orderId/verify')
  verifyPaymentOrder(@Param('orderId') orderId: string) {
    return this.adminService.verifyPaymentOrder(orderId);
  }
}
