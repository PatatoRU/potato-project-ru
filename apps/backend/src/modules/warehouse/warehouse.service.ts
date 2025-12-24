import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface StockMovement {
  productId: string;
  quantity: number;
  type: 'IN' | 'OUT' | 'ADJUSTMENT';
  reason: string;
  userId: string;
}

@Injectable()
export class WarehouseService {
  constructor(private prisma: PrismaService) {}

  /**
   * Получить остатки товара
   */
  async getProductStock(productId: string): Promise<number> {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
      select: { stock: true },
    });

    return product?.stock || 0;
  }

  /**
   * Списание товара со склада
   */
  async writeOff(movement: StockMovement): Promise<boolean> {
    const product = await this.prisma.product.findUnique({
      where: { id: movement.productId },
    });

    if (!product) {
      throw new Error('Товар не найден');
    }

    const currentStock = product.stock || 0;
    
    if (movement.type === 'OUT' && currentStock < movement.quantity) {
      throw new Error('Недостаточно товара на складе');
    }

    const newStock =
      movement.type === 'IN'
        ? currentStock + movement.quantity
        : movement.type === 'OUT'
        ? currentStock - movement.quantity
        : movement.quantity; // ADJUSTMENT

    await this.prisma.product.update({
      where: { id: movement.productId },
      data: { stock: newStock },
    });

    // TODO: Создать запись в таблице StockMovement для истории
    // await this.prisma.stockMovement.create({
    //   data: {
    //     productId: movement.productId,
    //     quantity: movement.quantity,
    //     type: movement.type,
    //     reason: movement.reason,
    //     userId: movement.userId,
    //   },
    // });

    return true;
  }

  /**
   * Получить все остатки
   */
  async getAllStocks(): Promise<Array<{ productId: string; name: string; stock: number }>> {
    const products = await this.prisma.product.findMany({
      select: {
        id: true,
        name: true,
        stock: true,
      },
    });

    return products.map((p) => ({
      productId: p.id,
      name: p.name,
      stock: p.stock || 0,
    }));
  }

  /**
   * Проверка наличия товара
   */
  async checkAvailability(productId: string, quantity: number): Promise<boolean> {
    const stock = await this.getProductStock(productId);
    return stock >= quantity;
  }
}
