import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AccountingService } from './accounting.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';

@ApiTags('accounting')
@Controller('accounting')
@UseGuards(JwtAuthGuard, RolesGuard)
@ApiBearerAuth()
export class AccountingController {
  constructor(private accountingService: AccountingService) {}

  @Roles('ADMIN', 'MANAGER')
  @Get('tax-report')
  @ApiOperation({ summary: 'Получить налоговый отчет' })
  async getTaxReport(@Query('period') period: string) {
    const reportPeriod = period || this.getCurrentPeriod();
    return this.accountingService.getTaxReport(reportPeriod);
  }

  @Roles('ADMIN', 'MANAGER')
  @Get('report')
  @ApiOperation({ summary: 'Получить бухгалтерский отчет' })
  async getAccountingReport(@Query('period') period: string) {
    const reportPeriod = period || this.getCurrentPeriod();
    return this.accountingService.getAccountingReport(reportPeriod);
  }

  private getCurrentPeriod(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    return `${year}-${month}`;
  }
}
