import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EgaisService } from './egais.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('egais')
@Controller('egais')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
export class EgaisController {
  constructor(private egaisService: EgaisService) {}

  @Post('validate')
  @ApiOperation({ summary: 'Проверка акцизной марки через ЕГАИС' })
  async validateMark(@Body('alcCode') alcCode: string) {
    return this.egaisService.validateMark(alcCode);
  }

  @Post('sale')
  @ApiOperation({ summary: 'Отправка информации о продаже алкоголя' })
  async reportSale(
    @Body('alcCode') alcCode: string,
    @Body('orderId') orderId: string,
    @Body('saleDate') saleDate: Date,
  ) {
    return this.egaisService.reportSale(alcCode, orderId, saleDate);
  }

  @Get('remains')
  @ApiOperation({ summary: 'Получить остатки алкоголя из ЕГАИС' })
  async getRemains() {
    return this.egaisService.getRemains();
  }
}
