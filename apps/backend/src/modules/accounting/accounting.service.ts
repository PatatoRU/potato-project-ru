import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface TaxReport {
  period: string; // YYYY-MM
  totalRevenue: number;
  totalTax: number;
  vat20: number;
  vat10: number;
  vat0: number;
}

@Injectable()
export class AccountingService {
  constructor(private prisma: PrismaService) {}

  /**
   * Получить налоговый отчет за период
   */
  async getTaxReport(period: string): Promise<TaxReport> {
    const [startDate, endDate] = this.getPeriodDates(period);

    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        paymentStatus: 'PAID',
      },
      include: {
        items: true,
      },
    });

    let totalRevenue = 0;
    let vat20 = 0;
    let vat10 = 0;
    let vat0 = 0;

    orders.forEach((order) => {
      totalRevenue += Number(order.total);
      // В реальности нужно учитывать НДС из каждого товара
      // Здесь упрощенная версия - 20% от общей суммы
      vat20 += Number(order.total) * 0.2;
    });

    const totalTax = vat20 + vat10 + vat0;

    return {
      period,
      totalRevenue,
      totalTax,
      vat20,
      vat10,
      vat0,
    };
  }

  /**
   * Получить бухгалтерский отчет
   */
  async getAccountingReport(period: string) {
    const [startDate, endDate] = this.getPeriodDates(period);

    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        paymentStatus: 'PAID',
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    const revenue = orders.reduce((sum, order) => sum + Number(order.total), 0);
    const cost = 0; // TODO: Рассчитать себестоимость
    const profit = revenue - cost;

    return {
      period,
      revenue,
      cost,
      profit,
      ordersCount: orders.length,
      averageOrder: orders.length > 0 ? revenue / orders.length : 0,
    };
  }

  private getPeriodDates(period: string): [Date, Date] {
    const [year, month] = period.split('-').map(Number);
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59, 999);
    return [startDate, endDate];
  }
}
