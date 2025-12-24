import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class PricingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Установить цену товара (базовая или для конкретной точки)
   */
  async setPrice(
    productId: string,
    basePrice: number,
    markup: number = 0,
    restaurantId?: string,
  ) {
    const finalPrice = basePrice * (1 + markup / 100);

    return this.prisma.productPrice.upsert({
      where: {
        productId_restaurantId: {
          productId,
          restaurantId: restaurantId || null,
        },
      },
      create: {
        productId,
        restaurantId: restaurantId || undefined,
        basePrice,
        markup,
        finalPrice,
      },
      update: {
        basePrice,
        markup,
        finalPrice,
      },
    });
  }

  /**
   * Получить цену товара для точки (или базовую)
   */
  async getPrice(productId: string, restaurantId?: string): Promise<number> {
    // Сначала ищем цену для конкретной точки
    if (restaurantId) {
      const price = await this.prisma.productPrice.findUnique({
        where: {
          productId_restaurantId: {
            productId,
            restaurantId,
          },
        },
      });

      if (price) {
        return Number(price.finalPrice);
      }
    }

    // Ищем базовую цену (restaurantId = null)
    const basePrice = await this.prisma.productPrice.findUnique({
      where: {
        productId_restaurantId: {
          productId,
          restaurantId: null,
        },
      },
    });

    if (basePrice) {
      return Number(basePrice.finalPrice);
    }

    // Если нет цены в таблице, берем из продукта
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { price: true },
    });

    return product ? Number(product.price) : 0;
  }

  /**
   * Получить все цены товара
   */
  async getProductPrices(productId: string) {
    return this.prisma.productPrice.findMany({
      where: { productId },
      include: {
        product: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });
  }

  /**
   * Рассчитать цену с наценкой
   */
  calculatePrice(basePrice: number, markup: number): number {
    return basePrice * (1 + markup / 100);
  }
}
