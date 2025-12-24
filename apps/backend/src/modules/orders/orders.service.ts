import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { RecipesService } from '../recipes/recipes.service';
import { KitchenGateway } from '../kitchen/kitchen.gateway';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class OrdersService {
  private readonly logger = new Logger(OrdersService.name);

  constructor(
    private prisma: any,
    private recipesService: RecipesService,
    private kitchenGateway: KitchenGateway,
    private notificationsService: NotificationsService,
  ) {}

  async create(userId: string, createOrderDto: CreateOrderDto) {
    try {
      // Генерация номера заказа
      const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

      // Проверка наличия ингредиентов на складе
      const missingIngredients: Array<{ productId: string; missing: Array<{ ingredient: string; required: number; available: number }> }> = [];

      for (const item of createOrderDto.items) {
        const check = await this.recipesService.checkIngredientsAvailability(
          item.productId,
          item.quantity
        );

        if (!check.available) {
          missingIngredients.push({
            productId: item.productId,
            missing: check.missing,
          });
        }
      }

      if (missingIngredients.length > 0) {
        const errorMessage = missingIngredients
          .map(
            (item) =>
              `Продукт ${item.productId}: ${item.missing
                .map((m) => `${m.ingredient} (нужно: ${m.required}, есть: ${m.available})`)
                .join(', ')}`
          )
          .join('; ');
        throw new Error(`Недостаточно ингредиентов: ${errorMessage}`);
      }

      // Создание заказа
      const order = await this.prisma.order.create({
        data: {
          userId,
          orderNumber,
          type: createOrderDto.type,
          deliveryAddress: createOrderDto.deliveryAddress || null,
          restaurantId: createOrderDto.restaurantId || null,
          deliveryTime: createOrderDto.deliveryTime || null,
          subtotal: createOrderDto.subtotal,
          deliveryFee: createOrderDto.deliveryFee || 0,
          discount: createOrderDto.discount || 0,
          total: createOrderDto.total,
          paymentMethod: createOrderDto.paymentMethod,
          comment: createOrderDto.comment || null,
          status: 'CONFIRMED',
          items: {
            create: createOrderDto.items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              modifiers: item.modifiers || null,
            })),
          },
        },
        include: {
          items: {
            include: {
              product: true,
            },
          },
        },
      });

      // Списание ингредиентов со склада после успешного создания заказа
      for (const item of createOrderDto.items) {
        await this.recipesService.writeOffIngredients(item.productId, item.quantity);
      }

      // Уведомляем кухню о новом заказе
      if (order.status === 'CONFIRMED' || order.status === 'PREPARING') {
        this.kitchenGateway.notifyNewOrder(order);
      }

      // Уведомления (звук + Telegram)
      await this.notificationsService.notifyNewOrder(order);

      return order;
    } catch (error) {
      this.logger.error(`Ошибка при создании заказа: ${error.message}`, error.stack);
      throw error;
    }
  }

  async findAll(userId: string | null) {
    const whereCondition = userId ? { userId } : {};
    return this.prisma.order.findMany({
      where: whereCondition,
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string, userId: string | null) {
    const whereCondition = userId ? { id, userId } : { id };
    return this.prisma.order.findFirst({
      where: whereCondition,
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }
}
