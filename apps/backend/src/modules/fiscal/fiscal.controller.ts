import { Controller, Post, Get, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FiscalService, FiscalReceipt } from './fiscal.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('fiscal')
@Controller('fiscal')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class FiscalController {
  constructor(private fiscalService: FiscalService) {}

  @Roles('MANAGER', 'CHEF', 'ADMIN')
  @Post('receipt')
  @ApiOperation({ summary: 'Печать чека на фискальном регистраторе' })
  async printReceipt(@Body() receipt: FiscalReceipt) {
    return this.fiscalService.printReceipt(receipt);
  }

  @Roles('MANAGER', 'ADMIN')
  @Post('shift/open')
  @ApiOperation({ summary: 'Открыть смену' })
  async openShift(@Body('operatorName') operatorName: string) {
    return this.fiscalService.openShift(operatorName);
  }

  @Roles('MANAGER', 'ADMIN')
  @Post('shift/close')
  @ApiOperation({ summary: 'Закрыть смену' })
  async closeShift() {
    return this.fiscalService.closeShift();
  }

  @Roles('MANAGER', 'CHEF', 'ADMIN')
  @Post('report/x')
  @ApiOperation({ summary: 'Печать X-отчета' })
  async printXReport() {
    return this.fiscalService.printXReport();
  }

  @Roles('MANAGER', 'ADMIN')
  @Post('report/z')
  @ApiOperation({ summary: 'Печать Z-отчета' })
  async printZReport() {
    return this.fiscalService.printZReport();
  }

  @Get('status')
  @ApiOperation({ summary: 'Получить статус фискального регистратора' })
  async getStatus() {
    return this.fiscalService.getStatus();
  }
}
