import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class MenuVisibilityService {
  constructor(private prisma: PrismaService) {}

  /**
   * Проверить, виден ли товар в текущее время
   */
  async isProductVisible(productId: string, date: Date = new Date()): Promise<boolean> {
    const visibilities = await this.prisma.productVisibility.findMany({
      where: {
        productId,
        isActive: true,
      },
    });

    if (visibilities.length === 0) {
      return true; // Нет ограничений - товар всегда виден
    }

    const currentHour = date.getHours();
    const currentMinute = date.getMinutes();
    const currentTime = currentHour * 60 + currentMinute; // в минутах от начала дня
    const currentDayOfWeek = date.getDay(); // 0 = воскресенье, 6 = суббота

    for (const visibility of visibilities) {
      const [startHour, startMinute] = visibility.startTime.split(':').map(Number);
      const [endHour, endMinute] = visibility.endTime.split(':').map(Number);
      
      const startTime = startHour * 60 + startMinute;
      const endTime = endHour * 60 + endMinute;

      // Проверяем день недели
      if (!visibility.daysOfWeek.includes(currentDayOfWeek)) {
        continue;
      }

      // Проверяем время
      if (currentTime >= startTime && currentTime <= endTime) {
        return true;
      }
    }

    return false;
  }

  /**
   * Установить расписание видимости товара
   */
  async setVisibility(
    productId: string,
    schedules: Array<{
      startTime: string; // HH:mm
      endTime: string; // HH:mm
      daysOfWeek: number[]; // 0-6
    }>,
  ) {
    // Удаляем старые расписания
    await this.prisma.productVisibility.deleteMany({
      where: { productId },
    });

    // Создаем новые
    return this.prisma.productVisibility.createMany({
      data: schedules.map((schedule) => ({
        productId,
        startTime: schedule.startTime,
        endTime: schedule.endTime,
        daysOfWeek: schedule.daysOfWeek,
      })),
    });
  }

  /**
   * Получить расписание видимости товара
   */
  async getVisibility(productId: string) {
    return this.prisma.productVisibility.findMany({
      where: { productId },
    });
  }

  /**
   * Получить видимые товары в текущее время
   */
  async getVisibleProducts(date: Date = new Date()) {
    const allProducts = await this.prisma.product.findMany({
      where: { isAvailable: true },
      include: {
        visibilities: {
          where: { isActive: true },
        },
      },
    });

    const visibleProducts = [];

    for (const product of allProducts) {
      if (product.visibilities.length === 0) {
        // Нет ограничений
        visibleProducts.push(product);
      } else {
        const isVisible = await this.isProductVisible(product.id, date);
        if (isVisible) {
          visibleProducts.push(product);
        }
      }
    }

    return visibleProducts;
  }
}
