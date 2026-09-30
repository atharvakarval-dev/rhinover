import { Controller, Get, Param, ParseIntPipe, Patch, Query, UseGuards } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { NotificationService } from './notification.service';
import { ListNotificationDto, ListNotificationResponseDto, UpdateNotificationReadResponseDto } from './dto/notification.dto';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationController {
    constructor(private readonly notificationService: NotificationService) {}

    @Get()
    async findAll(@Query() params: ListNotificationDto) {
        const response = await this.notificationService.findAll(params);
        return plainToInstance(ListNotificationResponseDto, response);
    }

    @Patch('read-all')
    async markAllRead() {
        const response = await this.notificationService.markAllRead();
        return plainToInstance(UpdateNotificationReadResponseDto, response);
    }

    @Patch(':id/read')
    async markRead(@Param('id', ParseIntPipe) id: number) {
        const response = await this.notificationService.markRead(id);
        return plainToInstance(UpdateNotificationReadResponseDto, response);
    }
}
