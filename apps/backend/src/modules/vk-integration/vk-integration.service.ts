
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { VK, API } from 'vk-io';
import { OrdersService } from '../orders/orders.service';
import { UsersService } from '../users/users.service';
import { MenuService } from '../menu/menu.service';

import { CreateOrderDto } from '../orders/dto/create-order.dto';

@Injectable()
export class VkIntegrationService {
  private readonly logger = new Logger(VkIntegrationService.name);
  private vk: VK;
  private api: API;

  constructor(
    private configService: ConfigService,
    private ordersService: OrdersService,
    private usersService: UsersService,
    private menuService: MenuService,
  ) {
    const token = this.configService.get<string>('VK_ACCESS_TOKEN');
    const groupId = this.configService.get<string>('VK_GROUP_ID');

    if (token && groupId) {
      this.vk = new VK({
        token,
      });

      this.api = this.vk.api;

      this.setupMessageHandler();
      this.logger.log('VK Integration initialized');
    } else {
      this.logger.warn('VK Integration not configured - tokens missing');
    }
  }

  /**
   * Настройка обработчика сообщений от пользователей
   */
  private async setupMessageHandler() {
    // Webhook для получения событий от VK
    // В реальности нужно настроить Callback API в настройках группы VK
  }

  /**
   * Обработка входящего сообщения от пользователя VK
   */
  async handleMessage(userId: number, text: string, payload?: any) {
    try {
      // Парсим команды и данные заказа из сообщения
      if (text.startsWith('/order') || payload?.type === 'order') {
        return await this.processOrder(userId, payload || {});
      }

      // Обработка других команд
      if (text.startsWith('/start')) {
        return await this.sendWelcomeMessage(userId);
      }

      if (text.startsWith('/menu')) {
        return await this.sendMenu(userId);
      }

      return await this.sendHelpMessage(userId);
    } catch (error) {
      this.logger.error('Error handling VK message', error);
      throw error;
    }
  }

  /**
   * Обработка заказа из VK
   */
  private async processOrder(vkUserId: number, orderData: any) {
    // Находим или создаем пользователя по VK ID
    let user = await this.usersService.findByVkId(vkUserId.toString());

    if (!user) {
      // Получаем информацию о пользователе VK
      const vkUserInfo = await this.api.users.get({
        user_ids: [vkUserId],
        fields: ['phone'],
      });

      const vkUser = vkUserInfo[0];

      // Создаем пользователя
      user = await this.usersService.create({
        vkId: vkUserId.toString(),
        firstName: vkUser.first_name,
        lastName: vkUser.last_name,
        email: undefined,
        phone: vkUser.phone || undefined,
        password: undefined,
      });
    }

    // Создаем заказ
    const createOrderDto: CreateOrderDto = {
      type: orderData.type || 'DELIVERY',
      items: orderData.items || [],
      subtotal: orderData.subtotal || 0,
      deliveryFee: orderData.deliveryFee || 0,
      discount: orderData.discount || 0,
      total: orderData.total || 0,
      paymentMethod: orderData.paymentMethod || 'CARD',
      deliveryAddress: orderData.deliveryAddress,
      restaurantId: orderData.restaurantId,
      deliveryTime: orderData.deliveryTime,
      comment: orderData.comment,
    };

    const order = await this.ordersService.create(user.id, createOrderDto);

    // Отправляем подтверждение пользователю
    await this.sendOrderConfirmation(vkUserId, order);

    return order;
  }

  /**
   * Отправка приветственного сообщения
   */
  private async sendWelcomeMessage(userId: number) {
    const message = `
🍟 Добро пожаловать в Картошкару!

Я помогу вам оформить заказ:
/menu - Посмотреть меню
/order - Оформить заказ
/status - Статус последнего заказа
/help - Помощь
    `;

    await this.sendMessage(userId, message);
  }

  /**
   * Отправка меню
   */
  private async sendMenu(userId: number) {
    try {
      // Получаем категории и популярные продукты
      const categories = await this.menuService.findAllCategories();
      const popularProducts = await this.menuService.findAllProducts({
        isPopular: true,
      });

      let message = '📋 Наше меню:\n\n';

      // Добавляем категории
      if (categories.length > 0) {
        message += '🍽️ Категории:\n';
        categories.slice(0, 5).forEach((category: any) => {
          message += `• ${category.name}\n`;
        });
        message += '\n';
      }

      // Добавляем популярные блюда
      if (popularProducts.length > 0) {
        popularProducts.slice(0, 8).forEach((product: any) => {
          const price = product.price ? `${product.price} ₽` : 'Цена по запросу';
          message += `• ${product.name} - ${price}\n`;
        });
        message += '\n';
      }

      message += '📱 Полное меню: https://kartoshkaru.ru/menu\n';
      message += '🛒 Заказать: /order';

      await this.sendMessage(userId, message);
    } catch (error) {
      this.logger.error('Error sending menu', error);
      const fallbackMessage = `
📋 Наше меню доступно на сайте: https://kartoshkaru.ru/menu

Или выберите блюдо для заказа через /order
      `;
      await this.sendMessage(userId, fallbackMessage);
    }
  }

  /**
   * Отправка справки
   */
  private async sendHelpMessage(userId: number) {
    const message = `
📞 Помощь:

/start - Главное меню
/menu - Посмотреть меню
/order - Оформить заказ
/status - Статус заказа

Для связи: @kartoshkaru_support
    `;

    await this.sendMessage(userId, message);
  }

  /**
   * Отправка подтверждения заказа
   */
  private async sendOrderConfirmation(vkUserId: number, order: any) {
    const message = `
✅ Заказ #${order.orderNumber} принят!

💰 Сумма: ${order.total} ₽
📦 Статус: ${order.status}

Отслеживать заказ: /status
    `;

    await this.sendMessage(vkUserId, message);
  }

  /**
   * Отправка сообщения пользователю VK
   */
  async sendMessage(userId: number, message: string, keyboard?: any) {
    try {
      await this.api.messages.send({
        user_id: userId,
        message,
        keyboard,
        random_id: Math.floor(Math.random() * 1000000),
      });
    } catch (error) {
      this.logger.error('Error sending VK message', error);
      throw error;
    }
  }

  /**
   * Отправка клавиатуры с кнопками для заказа
   */
  async sendOrderKeyboard(userId: number) {
    const keyboard = {
      inline: true,
      buttons: [
        [
          {
            action: {
              type: 'text',
              label: '🍟 Завтраки',
              payload: JSON.stringify({ type: 'category', category: 'breakfast' }),
            },
          },
          {
            action: {
              type: 'text',
              label: '🍔 Обеды',
              payload: JSON.stringify({ type: 'category', category: 'lunch' }),
            },
          },
        ],
        [
          {
            action: {
              type: 'text',
              label: '🥤 Напитки',
              payload: JSON.stringify({ type: 'category', category: 'drinks' }),
            },
          },
        ],
      ],
    };

    await this.sendMessage(userId, 'Выберите категорию:', keyboard);
  }
}
