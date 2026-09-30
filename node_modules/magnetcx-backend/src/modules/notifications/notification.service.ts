import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ClsService } from 'nestjs-cls';
import { Notification } from './entities/notification.entity';
import { Auth } from '../../common/enums/auth.enum';

export interface CreateNotificationParams {
    organizationId: number;
    userId: number;
    title: string;
    message?: string;
    type: string;
    meta?: Record<string, any>;
}

@Injectable()
export class NotificationService {
    constructor(
        @InjectRepository(Notification)
        private readonly notificationRepository: Repository<Notification>,
        private readonly cls: ClsService,
    ) {}

    /**
     * Creates a notification without requiring a request context (CLS).
     * Used by automations such as the Calendly webhook.
     */
    async create(params: CreateNotificationParams) {
        const notification = this.notificationRepository.create({
            organizationId: params.organizationId,
            userId: params.userId,
            title: params.title,
            message: params.message,
            type: params.type,
            meta: params.meta,
            isRead: false,
        });
        return this.notificationRepository.save(notification);
    }

    async findAll(params: { take: number; skip: number }) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const where = {
            organizationId: currentUser.organizationId,
            userId: currentUser.id,
        };

        const [notifications, total] = await this.notificationRepository.findAndCount({
            where,
            order: { createdAt: 'DESC' },
            take: params.take,
            skip: params.skip,
        });

        const unreadCount = await this.notificationRepository.count({
            where: { ...where, isRead: false },
        });

        return { notifications, total, unreadCount };
    }

    async markRead(id: number) {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        const notification = await this.notificationRepository.findOne({
            where: {
                id,
                organizationId: currentUser.organizationId,
                userId: currentUser.id,
            },
        });
        if (!notification) throw new NotFoundException('Notification not found.');

        notification.isRead = true;
        await this.notificationRepository.save(notification);
        return { message: 'Notification has been marked as read.' };
    }

    async markAllRead() {
        const currentUser = this.cls.get(Auth.CURRENT_USER);
        await this.notificationRepository.update(
            {
                organizationId: currentUser.organizationId,
                userId: currentUser.id,
                isRead: false,
            },
            { isRead: true },
        );
        return { message: 'All notifications have been marked as read.' };
    }
}
