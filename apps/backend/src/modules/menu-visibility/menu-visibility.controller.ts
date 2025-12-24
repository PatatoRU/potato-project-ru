import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { MenuVisibilityService } from './menu-visibility.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../permissions/permissions.service';

@ApiTags('menu-visibility')
@Controller('menu-visibility')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class MenuVisibilityController {
  constructor(private menuVisibilityService: MenuVisibilityService) {}

  @RequirePermissions(Permission.PRODUCT_EDIT)
  @Post(':productId')
  @ApiOperation({ summary: 'Установить расписание видимости товара' })
  async setVisibility(
    @Param('productId') productId: string,
    @Body() schedules: Array<{ startTime: string; endTime: string; daysOfWeek: number[] }>,
  ) {
    return this.menuVisibilityService.setVisibility(productId, schedules);
  }

  @RequirePermissions(Permission.PRODUCT_VIEW)
  @Get(':productId')
  @ApiOperation({ summary: 'Получить расписание видимости товара' })
  async getVisibility(@Param('productId') productId: string) {
    return this.menuVisibilityService.getVisibility(productId);
  }

  @RequirePermissions(Permission.PRODUCT_VIEW)
  @Get('visible/products')
  @ApiOperation({ summary: 'Получить видимые товары в текущее время' })
  async getVisibleProducts() {
    return this.menuVisibilityService.getVisibleProducts();
  }

  @RequirePermissions(Permission.PRODUCT_VIEW)
  @Get(':productId/check')
  @ApiOperation({ summary: 'Проверить видимость товара' })
  async isProductVisible(@Param('productId') productId: string) {
    return {
      visible: await this.menuVisibilityService.isProductVisible(productId),
    };
  }
}
