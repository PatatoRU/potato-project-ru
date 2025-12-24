import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Telegraf, Context, Markup } from 'telegraf';
import { OrdersService } from '../orders/orders.service';
import { UsersService } from '../users/users.service';
import { CreateOrderDto } from '../orders/dto/create-order.dto';
import { TelegramNotificationService } from './telegram-notification.service';

@Injectable()
export class TelegramService implements OnModuleInit {
  private readonly logger = new Logger(TelegramService.name);
  private bot: Telegraf;

  constructor(
    private configService: ConfigService,
    private ordersService: OrdersService,
    private usersService: UsersService,
    private telegramNotificationService: TelegramNotificationService,
  ) {
    const token = this.configService.get<string>('TELEGRAM_BOT_TOKEN');

    if (token) {
      this.bot = new Telegraf(token);
      this.setupCommands();
      this.logger.log('Telegram Bot initialized');
    } else {
      this.logger.warn('Telegram Bot not configured - token missing');
    }
  }

  async onModuleInit() {
    if (this.bot) {
      try {
        await this.bot.launch();
        this.logger.log('Telegram Bot started');
      } catch (error) {
        this.logger.error('Error starting Telegram Bot', error);
      }
    }
  }

  /**
   * Настройка команд бота
   */
  private setupCommands() {
    // Команда /start
    this.bot.start(async (ctx: Context) => {
      await this.handleStart(ctx);
    });

    // Команда /menu
    this.bot.command('menu', async (ctx: Context) => {
      await this.handleMenu(ctx);
    });

    // Команда /order
    this.bot.command('order', async (ctx: Context) => {
      await this.handleOrder(ctx);
    });

    // Команда /status
    this.bot.command('status', async (ctx: Context) => {
      await this.handleStatus(ctx);
    });

    // Команда /help
    this.bot.help(async (ctx: Context) => {
      await this.handleHelp(ctx);
    });

    // Обработка callback query (нажатия на кнопки)
    this.bot.on('callback_query', async (ctx: Context) => {
      await this.handleCallbackQuery(ctx);
    });

    // Обработка текстовых сообщений
    this.bot.on('text', async (ctx: Context) => {
      await this.handleTextMessage(ctx);
    });

    // Обработка ошибок
    this.bot.catch((err, ctx) => {
      this.logger.error(`Error for ${ctx.updateType}`, err);
    });
  }

  /**
   * Обработка команды /start
   */
  private async handleStart(ctx: Context) {
    const message = `
🍟 Добро пожаловать в Картошкару!

Я помогу вам оформить заказ. Используйте команды:
    `;

    const keyboard = Markup.keyboard([
      ['📋 Меню', '🛒 Оформить заказ'],
      ['📦 Статус заказа', '❓ Помощь'],
    ]).resize();

    await ctx.reply(message, keyboard);
  }

  /**
   * Обработка команды /menu
   */
  private async handleMenu(ctx: Context) {
    const message = `
📋 Наше меню доступно на сайте:
https://kartoshkaru.ru/menu

Или выберите категорию для быстрого заказа:
    `;

    const keyboard = Markup.inlineKeyboard([
      [
        Markup.button.callback('🍟 Завтраки', 'category:breakfast'),
        Markup.button.callback('🍔 Обеды', 'category:lunch'),
      ],
      [
        Markup.button.callback('🥤 Напитки', 'category:drinks'),
        Markup.button.callback('🍰 Десерты', 'category:desserts'),
      ],
    ]);

    await ctx.reply(message, keyboard);
  }

  /**
   * Обработка команды /order
   */
  private async handleOrder(ctx: Context) {
    await this.handleMenu(ctx);
  }

  /**
   * Обработка команды /status
   */
  private async handleStatus(ctx: Context) {
    const telegramId = ctx.from.id.toString();
    const user = await this.usersService.findByTelegramId(telegramId);

    if (!user) {
      await ctx.reply('Вы не делали заказы. Оформите первый заказ через /order');
      return;
    }

    // Получаем последний заказ пользователя
    const orders = await this.ordersService.findAll(user.id);
    const lastOrder = orders[0];

    if (!lastOrder) {
      await ctx.reply('У вас нет заказов');
      return;
    }

    const statusEmoji = this.getStatusEmoji(lastOrder.status);
    const message = `
📦 Заказ #${lastOrder.orderNumber}

${statusEmoji} Статус: ${this.getStatusText(lastOrder.status)}
💰 Сумма: ${lastOrder.total} ₽

Время создания: ${new Date(lastOrder.createdAt).toLocaleString('ru-RU')}
    `;

    await ctx.reply(message);
  }

  /**
   * Обработка команды /help
   */
  private async handleHelp(ctx: Context) {
    const message = `
📞 Помощь:

/start - Главное меню
/menu - Посмотреть меню
/order - Оформить заказ
/status - Статус последнего заказа
/help - Эта справка

Для связи с поддержкой:
📧 support@kartoshkaru.ru
📱 +7 (XXX) XXX-XX-XX
    `;

    await ctx.reply(message);
  }

  /**
   * Обработка callback query (нажатия на кнопки)
   */
  private async handleCallbackQuery(ctx: Context) {
    const callbackData = (ctx.callbackQuery as any).data;

    if (callbackData.startsWith('category:')) {
      const category = callbackData.split(':')[1];
      await this.handleCategorySelection(ctx, category);
    }

    await ctx.answerCbQuery();
  }

  /**
   * Обработка выбора категории
   */
  private async handleCategorySelection(ctx: Context, category: string) {
    // TODO: Получить товары из категории и отправить клавиатуру
    await ctx.reply(`Выбрана категория: ${category}\nФункция в разработке`);
  }

  /**
   * Обработка текстовых сообщений
   */
  private async handleTextMessage(ctx: Context) {
    const text = (ctx.message as any).text;

    if (text === '📋 Меню' || text.toLowerCase().includes('меню')) {
      await this.handleMenu(ctx);
    } else if (text === '🛒 Оформить заказ' || text.toLowerCase().includes('заказ')) {
      await this.handleOrder(ctx);
    } else if (text === '📦 Статус заказа' || text.toLowerCase().includes('статус')) {
      await this.handleStatus(ctx);
    } else if (text === '❓ Помощь' || text.toLowerCase().includes('помощь')) {
      await this.handleHelp(ctx);
    }
  }

  /**
   * Обработка заказа через Telegram
   */
  async processOrder(telegramUserId: string, orderData: any) {
    // Находим или создаем пользователя
    let user = await this.usersService.findByTelegramId(telegramUserId);

    if (!user) {
      const telegramUser = await this.bot.telegram.getChat(telegramUserId);
      const chat = telegramUser as any;

      user = await this.usersService.create({
        telegramId: telegramUserId,
        firstName: chat.first_name,
        lastName: chat.last_name,
        email: undefined,
        phone: undefined,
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
    await this.sendOrderConfirmation(telegramUserId, order);

    // Отправляем уведомление администраторам
    await this.telegramNotificationService.notifyNewOrder(order);

    return order;
  }

  /**
   * Отправка подтверждения заказа
   */
  private async sendOrderConfirmation(telegramUserId: string, order: any) {
    const message = `
✅ Заказ #${order.orderNumber} принят!

💰 Сумма: ${order.total} ₽
📦 Статус: ${this.getStatusText(order.status)}

Отслеживать заказ: /status
    `;

    await this.bot.telegram.sendMessage(telegramUserId, message);
  }

  /**
   * Получить эмодзи для статуса
   */
  private getStatusEmoji(status: string): string {
    switch (status) {
      case 'PENDING':
        return '⏳';
      case 'CONFIRMED':
        return '✅';
      case 'PREPARING':
        return '👨‍🍳';
      case 'READY':
        return '🎉';
      case 'IN_DELIVERY':
        return '🚚';
      case 'DELIVERED':
        return '✓';
      case 'CANCELLED':
        return '❌';
      default:
        return '📦';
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
   * Отправить сообщение пользователю
   */
  async sendMessage(chatId: string, message: string, options?: any) {
    try {
      await this.bot.telegram.sendMessage(chatId, message, options);
    } catch (error) {
      this.logger.error('Error sending Telegram message', error);
      throw error;
    }
  }
}
