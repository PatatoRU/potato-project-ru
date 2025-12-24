import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { OrderStatus } from '@prisma/client';

export interface KitchenOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  type: string;
  items: Array<{
    id: string;
    product: {
      id: string;
      name: string;
      category?: {
        name: string;
      };
    };
    quantity: number;
    comment?: string;
  }>;
  createdAt: Date;
  priority: number; // Приоритет: 1 - высокий (с собой), 2 - средний (в зале), 3 - низкий (доставка)
}

@Injectable()
export class KitchenService {
  constructor(private prisma: PrismaService) {}

  /**
   * Получить активные заказы для кухни
   */
  async getActiveOrders(): Promise<KitchenOrder[]> {
    const orders = await this.prisma.order.findMany({
      where: {
        status: {
          in: ['CONFIRMED', 'PREPARING'],
        },
      },
      include: {
        items: {
          include: {
            product: {
              include: {
                category: true,
              },
            },
          },
        },
      },
      orderBy: [
        { createdAt: 'asc' }, // Сначала старые
      ],
    });

    return orders.map((order) => ({
      id: order.id,
      orderNumber: order.orderNumber,
      status: order.status,
      type: order.type,
      items: order.items.map((item) => ({
        id: item.id,
        product: {
          id: item.product.id,
          name: item.product.name,
          category: item.product.category ? {
            name: item.product.category.name,
          } : undefined,
        },
        quantity: item.quantity,
        comment: null, // TODO: добавить поле comment в OrderItem
      })),
      createdAt: order.createdAt,
      priority: this.calculatePriority(order.type),
    })).sort((a, b) => {
      // Сортировка: сначала по приоритету, потом по времени
      if (a.priority !== b.priority) {
        return a.priority - b.priority;
      }
      return a.createdAt.getTime() - b.createdAt.getTime();
    });
  }

  /**
   * Обновить статус заказа
   */
  async updateOrderStatus(orderId: string, status: string): Promise<any> {
    const order = await this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: status as OrderStatus,
        ...(status === 'READY' && { readyAt: new Date() }),
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    return order;
  }

  /**
   * Группировка заказов по типу приготовления
   */
  async getOrdersByCategory(): Promise<Record<string, KitchenOrder[]>> {
    const orders = await this.getActiveOrders();
    const grouped: Record<string, KitchenOrder[]> = {};

    orders.forEach((order) => {
      order.items.forEach((item) => {
        const category = item.product.category?.name || 'Другое';
        if (!grouped[category]) {
          grouped[category] = [];
        }
        
        // Создаем отдельную запись для каждого товара
        grouped[category].push({
          ...order,
          items: [item],
        });
      });
    });

    return grouped;
  }

  /**
   * Рассчитать приоритет заказа
   */
  private calculatePriority(orderType: string): number {
    switch (orderType) {
      case 'TAKEAWAY':
        return 1; // Высокий приоритет
      case 'PICKUP':
        return 2; // Средний приоритет
      case 'DELIVERY':
        return 3; // Низкий приоритет
      default:
        return 2;
    }
  }
}
