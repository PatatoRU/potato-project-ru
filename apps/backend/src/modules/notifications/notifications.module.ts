import { Module, forwardRef, OnModuleInit } from '@nestjs/common';
import { NotificationsController } from './notifications.controller';
import { NotificationsService } from './notifications.service';
import { SoundNotificationService } from './sound-notification.service';
import { TelegramModule } from '../telegram/telegram.module';
import { TelegramNotificationService } from '../telegram/telegram-notification.service';
import { OrdersModule } from '../orders/orders.module';

@Module({
  imports: [
    TelegramModule,
    forwardRef(() => OrdersModule),
  ],
  controllers: [NotificationsController],
  providers: [NotificationsService, SoundNotificationService],
  exports: [NotificationsService, SoundNotificationService],
})
export class NotificationsModule implements OnModuleInit {
  constructor(
    private ordersService: any,
    private notificationsService: NotificationsService,
    private telegramNotificationService: TelegramNotificationService,
  ) {}

  async onModuleInit() {
    // Устанавливаем сервис уведомлений в OrdersService
    if (this.ordersService && this.ordersService.setNotificationsService) {
      this.ordersService.setNotificationsService(this.notificationsService);
    }

    // Устанавливаем Telegram сервис в NotificationsService
    this.notificationsService.setTelegramService(this.telegramNotificationService);
  }
}
