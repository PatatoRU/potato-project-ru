import { Controller, Post, Get, Body, Param, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { HonestSignService } from './honest-sign.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('honest-sign')
@Controller('honest-sign')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class HonestSignController {
  constructor(private honestSignService: HonestSignService) {}

  @Post('validate')
  @ApiOperation({ summary: 'Проверка кода маркировки' })
  async validateMarkingCode(@Body('cis') cis: string) {
    return this.honestSignService.validateMarkingCode(cis);
  }

  @Post('sale')
  @ApiOperation({ summary: 'Отправка информации о продаже маркированного товара' })
  async reportSale(
    @Body('cis') cis: string,
    @Body('orderId') orderId: string,
    @Body('saleDate') saleDate: Date,
  ) {
    return this.honestSignService.reportSale(cis, orderId, saleDate);
  }

  @Get('product/:cis')
  @ApiOperation({ summary: 'Получить информацию о товаре по коду маркировки' })
  async getProductInfo(@Param('cis') cis: string) {
    return this.honestSignService.getProductInfo(cis);
  }
}
