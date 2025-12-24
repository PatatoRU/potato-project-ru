import { Controller, Get, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { KitchenService } from './kitchen.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../permissions/permissions.service';

@ApiTags('kitchen')
@Controller('kitchen')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class KitchenController {
  constructor(private kitchenService: KitchenService) {}

  @RequirePermissions(Permission.KITCHEN_VIEW)
  @Get('orders')
  @ApiOperation({ summary: 'Получить активные заказы для кухни' })
  async getActiveOrders() {
    return this.kitchenService.getActiveOrders();
  }

  @RequirePermissions(Permission.KITCHEN_VIEW)
  @Get('orders/by-category')
  @ApiOperation({ summary: 'Получить заказы, сгруппированные по категориям' })
  async getOrdersByCategory() {
    return this.kitchenService.getOrdersByCategory();
  }
}
