import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class MenuService {
  constructor(private prisma: PrismaService) {}

  async findAllCategories() {
    return this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findAllGroups() {
    return this.prisma.productGroup.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        children: true,
        products: {
          where: { isAvailable: true },
          take: 10, // Для примера берем первые 10
        },
      },
    });
  }

  async findAllProducts(filters?: {
    categoryId?: string;
    groupId?: string;
    isVegetarian?: boolean;
    isSpicy?: boolean;
    isNew?: boolean;
    isPopular?: boolean;
  }) {
    const products = await this.prisma.product.findMany({
      where: {
        isAvailable: true,
        ...filters,
      },
      include: {
        category: true,
        modifiers: {
          include: {
            modifier: {
              include: {
                options: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    // Преобразуем продукты для фронтенда с техкартой
    return products.map((product) => ({
      ...product,
      price: Number(product.price),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : undefined,
      techCard: {
        ingredients: product.ingredients || [],
        allergens: product.allergens || [],
        nutritionalInfo: {
          calories: product.calories || undefined,
          proteins: product.proteins ? Number(product.proteins) : undefined,
          fats: product.fats ? Number(product.fats) : undefined,
          carbs: product.carbs ? Number(product.carbs) : undefined,
        },
        weight: product.weight || undefined,
        cookingTime: product.cookingTime || undefined,
        shelfLife: product.shelfLife || undefined,
      },
    }));
  }

  async findOneProduct(id: string) {
    const product = await this.prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        modifiers: {
          include: {
            modifier: {
              include: {
                options: true,
              },
            },
          },
        },
      },
    });

    if (!product) return null;

    // Преобразуем данные для фронтенда (тех карта)
    return {
      ...product,
      price: Number(product.price),
      oldPrice: product.oldPrice ? Number(product.oldPrice) : undefined,
      techCard: {
        ingredients: product.ingredients || [],
        allergens: product.allergens || [],
        nutritionalInfo: {
          calories: product.calories || undefined,
          proteins: product.proteins ? Number(product.proteins) : undefined,
          fats: product.fats ? Number(product.fats) : undefined,
          carbs: product.carbs ? Number(product.carbs) : undefined,
        },
        weight: product.weight || undefined,
        cookingTime: product.cookingTime || undefined,
        shelfLife: product.shelfLife || undefined,
      },
    };
  }
}