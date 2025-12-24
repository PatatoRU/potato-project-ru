import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface Promotion {
  id: string;
  name: string;
  description: string;
  type: 'DISCOUNT_PERCENT' | 'DISCOUNT_FIXED' | 'BONUS_MULTIPLIER';
  value: number;
  minOrderAmount?: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}

@Injectable()
export class PromotionsService {
  constructor(private prisma: PrismaService) {}

  /**
   * Получить активные акции
   */
  async getActivePromotions(): Promise<Promotion[]> {
    const now = new Date();
    // В реальности нужна таблица Promotions
    // Здесь возвращаем пустой массив как заглушку
    return [];
  }

  /**
   * Применить акцию к заказу
   */
  async applyPromotion(
    orderTotal: number,
    promotionCode?: string,
  ): Promise<{ discount: number; promotionId?: string }> {
    if (!promotionCode) {
      return { discount: 0 };
    }

    // В реальности нужно найти акцию по коду и применить её
    // Здесь упрощенная версия
    return { discount: 0 };
  }

  /**
   * Применить списание баллов
   */
  async applyBonusPoints(
    userId: string,
    pointsToUse: number,
    orderTotal: number,
  ): Promise<{ discount: number; pointsUsed: number }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.bonusPoints) {
      return { discount: 0, pointsUsed: 0 };
    }

    const availablePoints = user.bonusPoints;
    const pointsToUseActual = Math.min(pointsToUse, availablePoints);
    
    // Конвертация баллов в рубли (например, 100 баллов = 100 рублей)
    const discount = pointsToUseActual;

    return {
      discount,
      pointsUsed: pointsToUseActual,
    };
  }

  /**
   * Начислить баллы за заказ
   */
  async awardBonusPoints(userId: string, orderTotal: number): Promise<number> {
    // Например, 1% от суммы заказа
    const points = Math.floor(orderTotal * 0.01);

    await this.prisma.user.update({
      where: { id: userId },
      data: {
        bonusPoints: {
          increment: points,
        },
      },
    });

    return points;
  }
}
