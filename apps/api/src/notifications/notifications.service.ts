import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import type { PaginationDto } from '../common/dto/pagination.dto';
import { paginate, type PaginatedResult } from '../common/pagination';
import { Notification, NotificationType } from './entities/notification.entity';

export type CreateNotificationInput = {
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  link?: string | null;
};

@Injectable()
export class NotificationsService {
  constructor(
    @InjectRepository(Notification)
    private readonly notificationRepo: Repository<Notification>,
  ) {}

  async create(input: CreateNotificationInput): Promise<Notification> {
    const notification = this.notificationRepo.create({
      ...input,
      link: input.link ?? null,
    });
    return this.notificationRepo.save(notification);
  }

  async createMany(items: CreateNotificationInput[]): Promise<void> {
    if (items.length === 0) return;
    await this.notificationRepo.insert(
      items.map((item) => ({ ...item, link: item.link ?? null })),
    );
  }

  async findForUser(
    recipientId: string,
    pagination: PaginationDto,
  ): Promise<PaginatedResult<Notification>> {
    const { skip, take } = pagination;

    const [data, total] = await this.notificationRepo.findAndCount({
      where: { recipientId },
      order: { createdAt: 'DESC', id: 'ASC' },
      skip,
      take,
    });

    return paginate(data, total, pagination);
  }

  async countUnread(recipientId: string): Promise<{ count: number }> {
    const count = await this.notificationRepo.count({
      where: { recipientId, readAt: IsNull() },
    });
    return { count };
  }

  async markAsRead(id: string, recipientId: string): Promise<Notification> {
    const notification = await this.notificationRepo.findOne({
      where: { id, recipientId },
    });
    if (!notification) {
      throw new NotFoundException('Notificación no encontrada');
    }
    if (!notification.readAt) {
      notification.readAt = new Date();
      await this.notificationRepo.save(notification);
    }
    return notification;
  }

  async markAllAsRead(recipientId: string): Promise<void> {
    await this.notificationRepo.update(
      { recipientId, readAt: IsNull() },
      { readAt: new Date() },
    );
  }
}
