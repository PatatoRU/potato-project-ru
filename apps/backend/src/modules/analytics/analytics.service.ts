import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { RecipesService } from '../recipes/recipes.service';

export interface DashboardStats {
  totalRevenue: number;
  totalOrders: number;
  avgOrderValue: number;
  activeOrders: number;
}

export interface TaxReport {
  period: string;
  totalRevenue: number;
  totalTax: number;
  vat20: number;
  vat10: number;
  vat0: number;
}

export interface TopProduct {
  product: any;
  quantitySold: number;
  revenue: number;
  profit: number;
}

@Injectable()
export class AnalyticsService {
  constructor(
    private prisma: any,
    private recipesService: RecipesService,
  ) {}

  /**
   * Получить статистику для дашборда
   */
  async getDashboardStats(startDate?: Date, endDate?: Date): Promise<DashboardStats> {
    const where = {
      createdAt: {
        gte: startDate || new Date(new Date().setHours(0, 0, 0, 0)),
        lte: endDate || new Date(),
      },
    };

    const [totalRevenue, totalOrders, orders] = await Promise.all([
      this.prisma.order.aggregate({
        where: {
          ...where,
          paymentStatus: 'PAID',
        },
        _sum: {
          total: true,
        },
      }),
      this.prisma.order.count({
        where,
      }),
      this.prisma.order.findMany({
        where,
        select: {
          total: true,
        },
      }),
    ]);

    const avgOrderValue =
      orders.length > 0
        ? orders.reduce((sum: number, order: any) => sum + Number(order.total), 0) / orders.length
        : 0;

    const activeOrders = await this.prisma.order.count({
      where: {
        status: {
          in: ['PENDING', 'CONFIRMED', 'PREPARING', 'READY', 'IN_DELIVERY'],
        },
      },
    });

    return {
      totalRevenue: Number(totalRevenue._sum.total || 0),
      totalOrders,
      avgOrderValue,
      activeOrders,
    };
  }

  /**
   * Получить популярные товары
   */
  async getPopularProducts(limit = 10, startDate?: Date, endDate?: Date): Promise<TopProduct[]> {
    const where = {
      order: {
        createdAt: {
          gte: startDate || new Date(new Date().setHours(0, 0, 0, 0)),
          lte: endDate || new Date(),
        },
        paymentStatus: 'PAID',
      },
    };

    const orderItems = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      where,
      _sum: {
        quantity: true,
      },
      _avg: {
        price: true,
      },
      orderBy: {
        _sum: {
          quantity: 'desc',
        },
      },
      take: limit,
    });

    const productIds = orderItems.map((item:any) => item.productId);
    const products = await this.prisma.product.findMany({
      where: {
        id: {
          in: productIds,
        },
      },
    });

    const results: TopProduct[] = [];

    for (const item of orderItems) {
      const product = products.find((p: any) => p.id === item.productId);
      if (!product) continue;

      const quantitySold = item._sum?.quantity || 0;
      const avgPrice = Number(item._avg?.price || 0);
      const revenue = quantitySold * avgPrice;

      // Рассчитываем прибыль (выручка - себестоимость)
      const cost = await this.recipesService.calculateCost(product.id);
      const profit = revenue - (cost * quantitySold);

      results.push({
        product,
        quantitySold,
        revenue,
        profit,
      });
    }

    return results.sort((a, b) => b.revenue - a.revenue);
  }

  /**
   * Получить заказы по статусам
   */
  async getOrdersByStatus(startDate?: Date, endDate?: Date) {
    const where = {
      createdAt: {
        gte: startDate || new Date(new Date().setHours(0, 0, 0, 0)),
        lte: endDate || new Date(),
      },
    };

    return this.prisma.order.groupBy({
      by: ['status'],
      where,
      _count: {
        id: true,
      },
    });
  }

  /**
   * Нагрузка по часам
   */
  async getHourlyLoad(startDate?: Date, endDate?: Date) {
    const where = {
      createdAt: {
        gte: startDate || new Date(new Date().setHours(0, 0, 0, 0)),
        lte: endDate || new Date(),
      },
      paymentStatus: 'PAID',
    };

    const orders = await this.prisma.order.findMany({
      where,
      select: {
        createdAt: true,
        total: true,
      },
    });

    const hourlyData: Record<number, { orders: number; revenue: number }> = {};

    orders.forEach((order: any) => {
      const hour = new Date(order.createdAt).getHours();
      if (!hourlyData[hour]) {
        hourlyData[hour] = { orders: 0, revenue: 0 };
      }
      hourlyData[hour].orders++;
      hourlyData[hour].revenue += Number(order.total);
    });

    return Object.entries(hourlyData).map(([hour, data]) => ({
      hour: parseInt(hour),
      orders: data.orders,
      revenue: data.revenue,
    }));
  }

  /**
   * Финансовый отчет (Z-отчет)
   */
  async getFinancialReport(shiftStart: Date, shiftEnd: Date) {
    const orders = await this.prisma.order.findMany({
      where: {
        createdAt: {
          gte: shiftStart,
          lte: shiftEnd,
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

    const totalRevenue = orders.reduce((sum: number, order: any) => sum + Number(order.total), 0);
    
    const paymentBreakdown = {
      card: 0,
      cash: 0,
      other: 0,
    };

    orders.forEach((order: any) => {
      switch (order.paymentMethod) {
        case 'CARD':
          paymentBreakdown.card += Number(order.total);
          break;
        case 'CASH':
          paymentBreakdown.cash += Number(order.total);
          break;
        default:
          paymentBreakdown.other += Number(order.total);
      }
    });

    // Рассчитываем себестоимость и прибыль
    let totalCost = 0;
    for (const order of orders) {
      for (const item of order.items) {
        const cost = await this.recipesService.calculateCost(item.productId);
        totalCost += cost * item.quantity;
      }
    }

    const profit = totalRevenue - totalCost;

    return {
      period: {
        start: shiftStart,
        end: shiftEnd,
      },
      ordersCount: orders.length,
      totalRevenue,
      totalCost,
      profit,
      paymentBreakdown,
    };
  }

  /**
   * Складской отчет - расход ингредиентов
   */
  async getWarehouseReport(startDate?: Date, endDate?: Date) {
    const where = {
      createdAt: {
        gte: startDate || new Date(new Date().setHours(0, 0, 0, 0)),
        lte: endDate || new Date(),
      },
      paymentStatus: 'PAID',
    };

    const orders = await this.prisma.order.findMany({
      where,
      include: {
        items: {
          include: {
            product: {
              include: {
                recipe: {
                  include: {
                    items: {
                      include: {
                        ingredient: true,
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    const ingredientUsage: Record<string, { name: string; unit: string; quantity: number; cost: number }> = {};

    for (const order of orders) {
      for (const item of order.items) {
        const recipe = item.product.recipe;
        if (!recipe) continue;

        for (const recipeItem of recipe.items) {
          const ingredientId = recipeItem.ingredientId;
          const quantity = Number(recipeItem.quantity) * item.quantity;
          const cost = Number(recipeItem.ingredient.cost || 0) * quantity;

          if (!ingredientUsage[ingredientId]) {
            ingredientUsage[ingredientId] = {
              name: recipeItem.ingredient.name,
              unit: recipeItem.ingredient.unit,
              quantity: 0,
              cost: 0,
            };
          }

          ingredientUsage[ingredientId].quantity += quantity;
          ingredientUsage[ingredientId].cost += cost;
        }
      }
    }

    return Object.values(ingredientUsage);
  }

  /**
   * Прогноз закупок (ингредиенты с низким остатком)
   */
  async getPurchaseForecast() {
    const lowStockIngredients = await this.recipesService.getLowStockIngredients();
    
    // Рассчитываем средний расход за последние 7 дней
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
    
    const warehouseReport = await this.getWarehouseReport(sevenDaysAgo, new Date());
    const dailyAverage: Record<string, number> = {};

    warehouseReport.forEach((item: any) => {
      dailyAverage[item.name] = (dailyAverage[item.name] || 0) + item.quantity / 7;
    });

    return lowStockIngredients.map((ingredient:any) => {
      const avgDailyUsage = dailyAverage[ingredient.name] || 0;
      const daysUntilOut = avgDailyUsage > 0 
        ? Math.floor(Number(ingredient.stock) / avgDailyUsage)
        : 0;
      
      return {
        ingredient: {
          id: ingredient.id,
          name: ingredient.name,
          unit: ingredient.unit,
          currentStock: Number(ingredient.stock),
          minStock: Number(ingredient.minStock || 0),
        },
        avgDailyUsage,
        daysUntilOut,
        recommendedPurchase: Math.max(
          Number(ingredient.minStock || 0) * 3 - Number(ingredient.stock),
          0
        ),
      };
    });
  }

  /**
   * Себестоимость блюд
   */
  async getDishCosts() {
    const products = await this.prisma.product.findMany({
      where: { isAvailable: true },
      include: {
        recipe: {
          include: {
            items: {
              include: {
                ingredient: true,
              },
            },
          },
        },
      },
    });

    const costs = [];

    for (const product of products) {
      const cost = await this.recipesService.calculateCost(product.id);
      const price = Number(product.price);
      const margin = price - cost;
      const marginPercent = price > 0 ? (margin / price) * 100 : 0;

      costs.push({
        product: {
          id: product.id,
          name: product.name,
        },
        cost,
        price,
        margin,
        marginPercent,
      });
    }

    return costs.sort((a, b) => b.margin - a.margin);
  }
}
