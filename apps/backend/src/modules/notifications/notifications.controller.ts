import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { NotificationsService } from './notifications.service';
import { SoundNotificationService } from './sound-notification.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('notifications')
@Controller('notifications')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class NotificationsController {
  constructor(
    private notificationsService: NotificationsService,
    private soundNotificationService: SoundNotificationService,
  ) {}

  @Post('test-sound')
  @ApiOperation({ summary: 'Тест звукового уведомления' })
  async testSound(@Body() body: { type: 'new-order' | 'order-ready' | 'order-cancelled' }) {
    switch (body.type) {
      case 'new-order':
        await this.soundNotificationService.playNewOrderSound();
        break;
      case 'order-ready':
        await this.soundNotificationService.playOrderReadySound();
        break;
      case 'order-cancelled':
        await this.soundNotificationService.playOrderCancelledSound();
        break;
    }

    return { success: true };
  }
}
