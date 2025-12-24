import { Controller, Get, Post, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { WarehouseService, StockMovement } from './warehouse.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('warehouse')
@Controller('warehouse')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class WarehouseController {
  constructor(private warehouseService: WarehouseService) {}

  @Get('stock/:productId')
  @ApiOperation({ summary: 'Получить остаток товара' })
  async getProductStock(@Param('productId') productId: string) {
    return { stock: await this.warehouseService.getProductStock(productId) };
  }

  @Get('stocks')
  @ApiOperation({ summary: 'Получить все остатки' })
  async getAllStocks() {
    return this.warehouseService.getAllStocks();
  }

  @Post('write-off')
  @ApiOperation({ summary: 'Списание товара со склада' })
  async writeOff(@Body() movement: StockMovement) {
    return this.warehouseService.writeOff(movement);
  }

  @Get('check/:productId/:quantity')
  @ApiOperation({ summary: 'Проверка наличия товара' })
  async checkAvailability(
    @Param('productId') productId: string,
    @Param('quantity') quantity: string,
  ) {
    return {
      available: await this.warehouseService.checkAvailability(
        productId,
        parseInt(quantity),
      ),
    };
  }
}
