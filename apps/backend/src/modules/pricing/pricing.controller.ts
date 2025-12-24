import { Controller, Get, Post, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { PricingService } from './pricing.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../permissions/permissions.service';

@ApiTags('pricing')
@Controller('pricing')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class PricingController {
  constructor(private pricingService: PricingService) {}

  @RequirePermissions(Permission.PRODUCT_EDIT)
  @Post(':productId')
  @ApiOperation({ summary: 'Установить цену товара' })
  async setPrice(
    @Param('productId') productId: string,
    @Body() data: { basePrice: number; markup?: number; restaurantId?: string },
  ) {
    return this.pricingService.setPrice(
      productId,
      data.basePrice,
      data.markup || 0,
      data.restaurantId,
    );
  }

  @RequirePermissions(Permission.PRODUCT_VIEW)
  @Get(':productId/price')
  @ApiOperation({ summary: 'Получить цену товара' })
  async getPrice(
    @Param('productId') productId: string,
    @Query('restaurantId') restaurantId?: string,
  ) {
    return { price: await this.pricingService.getPrice(productId, restaurantId) };
  }

  @RequirePermissions(Permission.PRODUCT_VIEW)
  @Get(':productId/prices')
  @ApiOperation({ summary: 'Получить все цены товара' })
  async getProductPrices(@Param('productId') productId: string) {
    return this.pricingService.getProductPrices(productId);
  }
}
