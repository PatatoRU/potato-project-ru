import { Controller, Get, Patch, Param, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CouriersService } from './couriers.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('couriers')
@Controller('couriers')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class CouriersController {
  constructor(private couriersService: CouriersService) {}

  @Get('orders/available')
  @ApiOperation({ summary: 'Получить доступные заказы на доставку' })
  async getAvailableOrders() {
    return this.couriersService.getAvailableOrders();
  }

  @Get('orders/my')
  @ApiOperation({ summary: 'Получить мои заказы' })
  async getMyOrders(@Request() req) {
    return this.couriersService.getCourierOrders(req.user.userId);
  }

  @Patch('orders/:id/accept')
  @ApiOperation({ summary: 'Принять заказ на доставку' })
  async acceptOrder(@Request() req, @Param('id') id: string) {
    return this.couriersService.acceptOrder(id, req.user.userId);
  }

  @Patch('orders/:id/complete')
  @ApiOperation({ summary: 'Завершить доставку' })
  async completeDelivery(@Request() req, @Param('id') id: string) {
    return this.couriersService.completeDelivery(id, req.user.userId);
  }
}
