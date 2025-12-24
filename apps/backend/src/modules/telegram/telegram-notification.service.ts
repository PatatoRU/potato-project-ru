import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Telegraf } from 'telegraf';

@Injectable()
export class TelegramNotificationService {
  private readonly logger = new Logger(TelegramNotificationService.name);
  private bot: Telegraf;
  private adminChatIds: string[];

  constructor(private configService: ConfigService) {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN');
    const adminIds = this.configService.get<string>('TELEGRAM_ADMIN_CHAT_IDS');

    if (token) {
      this.bot = new Telegraf(token);
      this.adminChatIds = adminIds ? adminIds.split(',') : [];
      this.logger.log('Telegram Notification Service initialized');
    } else {
      this.logger.warn('Telegram Notification Service not configured');
    }
  }

  /**
   * Уведомление о новом заказе
   */
  async notifyNewOrder(order: any) {
    if (!this.bot || this.adminChatIds.length === 0) {
      return;
    }

    const message = `
🔔 НОВЫЙ ЗАКАЗ!

📦 Заказ #${order.orderNumber}
👤 Клиент: ${order.user?.firstName || 'Не указан'} ${order.user?.lastName || ''}
💰 Сумма: ${order.total} ₽
📱 Тип: ${this.getOrderTypeText(order.type)}
📍 Адрес: ${order.deliveryAddress || 'Самовывоз'}
💳 Оплата: ${this.getPaymentMethodText(order.paymentMethod)}

Время: ${new Date(order.createdAt).toLocaleString('ru-RU')}
    `;

    // Отправляем всем администраторам
    for (const chatId of this.adminChatIds) {
      try {
        await this.bot.telegram.sendMessage(chatId, message);
      } catch (error) {
        this.logger.error(`Error sending notification to ${chatId}`, error);
      }
    }
  }

  /**
   * Уведомление об изменении статуса заказа
   */
  async notifyOrderStatusChange(order: any, oldStatus: string) {
    if (!this.bot || this.adminChatIds.length === 0) {
      return;
    }

    const message = `
📦 Статус заказа изменен

Заказ #${order.orderNumber}
Статус: ${this.getStatusText(oldStatus)} → ${this.getStatusText(order.status)}
    `;

    for (const chatId of this.adminChatIds) {
      try {
        await this.bot.telegram.sendMessage(chatId, message);
      } catch (error) {
        this.logger.error(`Error sending status notification to ${chatId}`, error);
      }
    }
  }

  /**
   * Получить текст типа заказа
   */
  private getOrderTypeText(type: string): string {
    switch (type) {
      case 'DELIVERY':
        return 'Доставка';
      case 'PICKUP':
        return 'Самовывоз';
      case 'TAKEAWAY':
        return 'С собой';
      default:
        return type;
    }
  }

  /**
   * Получить текст способа оплаты
   */
  private getPaymentMethodText(method: string): string {
    switch (method) {
      case 'CARD':
        return 'Карта';
      case 'CASH':
        return 'Наличные';
      case 'ONLINE':
        return 'Онлайн';
      default:
        return method;
    }
  }

  /**
   * Получить текст статуса
   */
  private getStatusText(status: string): string {
    switch (status) {
      case 'PENDING':
        return 'Ожидает подтверждения';
      case 'CONFIRMED':
        return 'Подтвержден';
      case 'PREPARING':
        return 'Готовится';
      case 'READY':
        return 'Готов';
      case 'IN_DELIVERY':
        return 'В доставке';
      case 'DELIVERED':
        return 'Доставлен';
      case 'CANCELLED':
        return 'Отменен';
      default:
        return status;
    }
  }

  /**
   * Добавить chat ID администратора
   */
  addAdminChatId(chatId: string) {
    if (!this.adminChatIds.includes(chatId)) {
      this.adminChatIds.push(chatId);
    }
  }

  /**
   * Удалить chat ID администратора
   */
  removeAdminChatId(chatId: string) {
    this.adminChatIds = this.adminChatIds.filter((id) => id !== chatId);
  }
}
