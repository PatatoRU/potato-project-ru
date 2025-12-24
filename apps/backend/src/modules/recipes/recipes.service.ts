import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

export interface RecipeItemInput {
  ingredientId: string;
  quantity: number;
}

@Injectable()
export class RecipesService {
  private readonly logger = new Logger(RecipesService.name);

  constructor(private prisma: PrismaService) {}

  /**
   * Создать или обновить рецепт товара
   */
  async setRecipe(productId: string, items: RecipeItemInput[]) {
    // Удаляем старый рецепт если есть
    await this.prisma.recipe.deleteMany({
      where: { productId },
    });

    // Создаем новый рецепт
    const recipe = await this.prisma.recipe.create({
      data: {
        productId,
        items: {
          create: items.map((item) => ({
            ingredientId: item.ingredientId,
            quantity: item.quantity,
          })),
        },
      },
      include: {
        items: {
          include: {
            ingredient: true,
          },
        },
      },
    });

    return recipe;
  }

  /**
   * Получить рецепт товара
   */
  async getRecipe(productId: string) {
    return this.prisma.recipe.findUnique({
      where: { productId },
      include: {
        items: {
          include: {
            ingredient: true,
          },
        },
      },
    });
  }

  /**
   * Рассчитать себестоимость товара по рецепту
   */
  async calculateCost(productId: string): Promise<number> {
    const recipe = await this.getRecipe(productId);
    if (!recipe || recipe.items.length === 0) {
      return 0;
    }

    let totalCost = 0;
    for (const item of recipe.items) {
      const ingredientCost = Number(item.ingredient.cost || 0);
      const quantity = Number(item.quantity);
      totalCost += ingredientCost * quantity;
    }

    return totalCost;
  }

  /**
   * Проверить, достаточно ли ингредиентов для приготовления
   */
  async checkIngredientsAvailability(productId: string, quantity: number): Promise<{
    available: boolean;
    missing: Array<{ ingredient: string; required: number; available: number }>;
  }> {
    const recipe = await this.getRecipe(productId);
    if (!recipe) {
      return { available: true, missing: [] };
    }

    const missing: Array<{ ingredient: string; required: number; available: number }> = [];

    for (const item of recipe.items) {
      const required = Number(item.quantity) * quantity;
      const available = Number(item.ingredient.stock || 0);

      if (available < required) {
        missing.push({
          ingredient: item.ingredient.name,
          required,
          available,
        });
      }
    }

    return {
      available: missing.length === 0,
      missing,
    };
  }

  /**
   * Списать ингредиенты при продаже
   */
  async writeOffIngredients(productId: string, quantity: number): Promise<boolean> {
    const recipe = await this.getRecipe(productId);
    if (!recipe) {
      return true; // Нет рецепта - нечего списывать
    }

    // Проверяем наличие
    const check = await this.checkIngredientsAvailability(productId, quantity);
    if (!check.available) {
      throw new Error(`Недостаточно ингредиентов: ${check.missing.map(m => m.ingredient).join(', ')}`);
    }

    // Списываем ингредиенты
    for (const item of recipe.items) {
      const quantityToWriteOff = Number(item.quantity) * quantity;

      await this.prisma.ingredient.update({
        where: { id: item.ingredientId },
        data: {
          stock: {
            decrement: quantityToWriteOff,
          },
        },
      });

      // Проверяем порог остатка и отправляем уведомление если нужно
      await this.checkStockThreshold(item.ingredientId);
    }

    return true;
  }

  /**
   * Проверить порог остатка ингредиента
   */
  private async checkStockThreshold(ingredientId: string) {
    const ingredient = await this.prisma.ingredient.findUnique({
      where: { id: ingredientId },
    });

    if (!ingredient || !ingredient.minStock) {
      return;
    }

    const currentStock = Number(ingredient.stock || 0);
    const minStock = Number(ingredient.minStock);

    if (currentStock <= minStock) {
      // TODO: Отправить уведомление (email, SMS, push)
      this.logger.warn(
        `Низкий остаток ингредиента: ${ingredient.name}. Текущий: ${currentStock}, Минимальный: ${minStock}`,
      );
    }
  }

  /**
   * Получить ингредиенты с низким остатком
   */
  async getLowStockIngredients() {
    const ingredients = await this.prisma.ingredient.findMany({
      where: {
        minStock: {
          not: null,
        },
      },
    });

    return ingredients.filter((ingredient) => {
      const stock = Number(ingredient.stock || 0);
      const minStock = Number(ingredient.minStock || 0);
      return stock <= minStock;
    });
  }
}
