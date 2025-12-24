import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RecipesService, RecipeItemInput } from './recipes.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../permissions/permissions.service';

@ApiTags('recipes')
@Controller('recipes')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class RecipesController {
  constructor(private recipesService: RecipesService) {}

  @RequirePermissions(Permission.PRODUCT_EDIT)
  @Post(':productId')
  @ApiOperation({ summary: 'Создать или обновить рецепт товара' })
  async setRecipe(
    @Param('productId') productId: string,
    @Body() items: RecipeItemInput[],
  ) {
    return this.recipesService.setRecipe(productId, items);
  }

  @RequirePermissions(Permission.PRODUCT_VIEW)
  @Get(':productId')
  @ApiOperation({ summary: 'Получить рецепт товара' })
  async getRecipe(@Param('productId') productId: string) {
    return this.recipesService.getRecipe(productId);
  }

  @RequirePermissions(Permission.PRODUCT_VIEW)
  @Get(':productId/cost')
  @ApiOperation({ summary: 'Рассчитать себестоимость товара' })
  async calculateCost(@Param('productId') productId: string) {
    return { cost: await this.recipesService.calculateCost(productId) };
  }

  @RequirePermissions(Permission.WAREHOUSE_VIEW)
  @Get('low-stock')
  @ApiOperation({ summary: 'Получить ингредиенты с низким остатком' })
  async getLowStockIngredients() {
    return this.recipesService.getLowStockIngredients();
  }
}
