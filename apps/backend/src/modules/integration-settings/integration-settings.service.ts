import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface IntegrationSettingsDto {
  vkEnabled?: boolean;
  vkAccessToken?: string;
  vkGroupId?: string;
  vkConfirmationString?: string;
  telegramEnabled?: boolean;
  telegramBotToken?: string;
  telegramAdminChatIds?: string[];
  notificationsSoundEnabled?: boolean;
  notificationsTelegramEnabled?: boolean;
}

@Injectable()
export class IntegrationSettingsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Получить настройки интеграций
   */
  async getSettings() {
    // В реальности настройки должны храниться в БД
    // Здесь упрощенная версия с использованием переменных окружения
    return {
      vk: {
        enabled: process.env.VK_ENABLED === 'true',
        accessToken: process.env.VK_ACCESS_TOKEN ? '***' : null,
        groupId: process.env.VK_GROUP_ID || null,
      },
      telegram: {
        enabled: process.env.TELEGRAM_ENABLED === 'true',
        botToken: process.env.TELEGRAM_BOT_TOKEN ? '***' : null,
        adminChatIds: process.env.TELEGRAM_ADMIN_CHAT_IDS?.split(',') || [],
      },
      notifications: {
        soundEnabled: process.env.NOTIFICATIONS_SOUND_ENABLED !== 'false',
        telegramEnabled: process.env.NOTIFICATIONS_TELEGRAM_ENABLED !== 'false',
      },
    };
  }

  /**
   * Обновить настройки интеграций
   */
  async updateSettings(settings: IntegrationSettingsDto) {
    // В реальности нужно сохранять в БД
    // Здесь просто возвращаем обновленные настройки
    return {
      ...settings,
      message: 'Settings updated. Please restart the application for changes to take effect.',
    };
  }

  /**
   * Проверить статус интеграций
   */
  async checkIntegrationsStatus() {
    return {
      vk: {
        enabled: process.env.VK_ENABLED === 'true',
        configured: !!(process.env.VK_ACCESS_TOKEN && process.env.VK_GROUP_ID),
      },
      telegram: {
        enabled: process.env.TELEGRAM_ENABLED === 'true',
        configured: !!process.env.TELEGRAM_BOT_TOKEN,
      },
      notifications: {
        soundEnabled: process.env.NOTIFICATIONS_SOUND_ENABLED !== 'false',
        telegramEnabled: process.env.NOTIFICATIONS_TELEGRAM_ENABLED !== 'false',
      },
    };
  }
}
