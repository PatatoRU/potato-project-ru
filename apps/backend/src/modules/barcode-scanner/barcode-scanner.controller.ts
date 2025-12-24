import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { BarcodeScannerService } from './barcode-scanner.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('barcode')
@Controller('barcode')
export class BarcodeScannerController {
  constructor(private barcodeScannerService: BarcodeScannerService) {}

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('process')
  @ApiOperation({ summary: 'Обработать отсканированный штрих-код или QR-код' })
  async processBarcode(@Query('barcode') barcode: string) {
    // Определяем, это QR-код маркировки или обычный штрих-код
    if (barcode.startsWith('01')) {
      // Это QR-код маркировки (Data Matrix)
      return this.barcodeScannerService.processMarkingCode(barcode);
    } else {
      // Обычный штрих-код
      return this.barcodeScannerService.processBarcode(barcode);
    }
  }
}