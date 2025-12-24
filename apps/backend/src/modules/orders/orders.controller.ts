import { Controller, Get, Post, Body, Param, Request, UseGuards, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiParam } from '@nestjs/swagger';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { Request as ExpressRequest } from 'express';

interface AuthenticatedRequest extends ExpressRequest {
  user: {
    userId: string;
    role: string;
  };
}

@ApiTags('orders')
@Controller('orders')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Создать новый заказ' })
  async create(@Request() req: AuthenticatedRequest, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.create(req.user.userId, createOrderDto);
  }

  @Get()
  @ApiOperation({ summary: 'Получить все заказы пользователя' })
  async findAll(@Request() req: AuthenticatedRequest) {
    return this.ordersService.findAll(req.user.userId);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Получить заказ по ID' })
  @ApiParam({ name: 'id', description: 'ID заказа' })
  async findOne(@Request() req: AuthenticatedRequest, @Param('id') id: string) {
    const order = await this.ordersService.findOne(id, req.user.userId);

    if (!order) {
      throw new ForbiddenException('Заказ не найден или у вас нет доступа к нему');
    }

    return order;
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Получить все заказы (только для админов и менеджеров)' })
  async findAllAdmin() {
    return this.ordersService.findAll(null); // Для админов - все заказы
  }

  @Get('admin/:id')
  @UseGuards(RolesGuard)
  @Roles('ADMIN', 'MANAGER')
  @ApiOperation({ summary: 'Получить заказ по ID (только для админов и менеджеров)' })
  @ApiParam({ name: 'id', description: 'ID заказа' })
  async findOneAdmin(@Param('id') id: string) {
    const order = await this.ordersService.findOne(id, null);

    if (!order) {
      throw new ForbiddenException('Заказ не найден');
    }

    return order;
  }
}
