import { Injectable, Logger, Inject, forwardRef } from '@nestjs/common';
import { SoundNotificationService } from './sound-notification.service';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private telegramNotificationService: any;

  constructor(
    private soundNotificationService: SoundNotificationService,
    private configService: ConfigService,
    @Inject(forwardRef(() => 'TelegramNotificationService')) telegramService?: any,
  ) {
    this.telegramNotificationService = telegramService;
  }

  setTelegramService(service: any) {
    this.telegramNotificationService = service;
  }

  /**
   * Уведомить о новом заказе
   */
  async notifyNewOrder(order: any) {
    // Проверяем настройки уведомлений
    const soundEnabled = this.configService.get<boolean>('NOTIFICATIONS_SOUND_ENABLED', true);
    const telegramEnabled = this.configService.get<boolean>('NOTIFICATIONS_TELEGRAM_ENABLED', true);

    const promises: Promise<any>[] = [];

    if (soundEnabled) {
      promises.push(this.soundNotificationService.playNewOrderSound());
    }

    if (telegramEnabled && this.telegramNotificationService) {
      promises.push(this.telegramNotificationService.notifyNewOrder(order));
    }

    await Promise.allSettled(promises);
  }

  /**
   * Уведомить об изменении статуса заказа
   */
  async notifyOrderStatusChange(order: any, oldStatus: string) {
    const telegramEnabled = this.configService.get<boolean>('NOTIFICATIONS_TELEGRAM_ENABLED', true);

    if (telegramEnabled && this.telegramNotificationService) {
      await this.telegramNotificationService.notifyOrderStatusChange(order, oldStatus);
    }
  }
}
