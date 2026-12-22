import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '@nestjs/authentication';
import { Can } from '@nestjs/authorization';
import { PaginationDto } from '../common/dto/pagination.dto';
import type { PaginatedResult } from '../common/pagination';
import { Notification } from './entities/notification.entity';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @Can.Anyone()
  findForUser(
    @CurrentUser('id') userId: string,
    @Query() pagination: PaginationDto,
  ): Promise<PaginatedResult<Notification>> {
    return this.notificationsService.findForUser(userId, pagination);
  }

  @Get('unread-count')
  @Can.Anyone()
  countUnread(@CurrentUser('id') userId: string): Promise<{ count: number }> {
    return this.notificationsService.countUnread(userId);
  }

  @Patch('read-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @Can.Anyone()
  async markAllAsRead(@CurrentUser('id') userId: string): Promise<void> {
    await this.notificationsService.markAllAsRead(userId);
  }

  @Patch(':id/read')
  @Can.Anyone()
  markAsRead(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser('id') userId: string,
  ): Promise<Notification> {
    return this.notificationsService.markAsRead(id, userId);
  }
}
