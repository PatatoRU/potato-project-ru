import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CouriersService {
  constructor(private prisma: PrismaService) {}

  async getAvailableOrders() {
    return this.prisma.order.findMany({
      where: {
        status: 'READY',
        type: 'DELIVERY',
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: 'asc',
      },
    });
  }

  async acceptOrder(orderId: string, courierId: string) {
    // TODO: Добавить связь курьера с заказом
    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'IN_DELIVERY',
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });
  }

  async completeDelivery(orderId: string, courierId: string) {
    return this.prisma.order.update({
      where: { id: orderId },
      data: {
        status: 'DELIVERED',
        deliveredAt: new Date(),
      },
    });
  }

  async getCourierOrders(courierId: string) {
    // TODO: Реализовать фильтрацию по курьеру
    return this.prisma.order.findMany({
      where: {
        status: {
          in: ['IN_DELIVERY', 'DELIVERED'],
        },
        type: 'DELIVERY',
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            phone: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
