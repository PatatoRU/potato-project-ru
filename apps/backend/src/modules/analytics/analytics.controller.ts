import { Controller, Get, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { AnalyticsService } from './analytics.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../permissions/permissions.service';

@ApiTags('analytics')
@Controller('analytics')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class AnalyticsController {
  constructor(private analyticsService: AnalyticsService) {}

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('dashboard')
  @ApiOperation({ summary: 'Получить статистику для дашборда' })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  async getDashboardStats(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getDashboardStats(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('popular-products')
  @ApiOperation({ summary: 'Получить популярные товары' })
  @ApiQuery({ name: 'limit', required: false, type: Number })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  async getPopularProducts(
    @Query('limit') limit?: string,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getPopularProducts(
      limit ? parseInt(limit) : 10,
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('orders-by-status')
  @ApiOperation({ summary: 'Получить заказы по статусам' })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  async getOrdersByStatus(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getOrdersByStatus(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('hourly-load')
  @ApiOperation({ summary: 'Нагрузка по часам' })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  async getHourlyLoad(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getHourlyLoad(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('financial-report')
  @ApiOperation({ summary: 'Финансовый отчет (Z-отчет)' })
  @ApiQuery({ name: 'startDate', required: true, type: Date })
  @ApiQuery({ name: 'endDate', required: true, type: Date })
  async getFinancialReport(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.analyticsService.getFinancialReport(
      new Date(startDate),
      new Date(endDate),
    );
  }

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('warehouse-report')
  @ApiOperation({ summary: 'Складской отчет - расход ингредиентов' })
  @ApiQuery({ name: 'startDate', required: false, type: Date })
  @ApiQuery({ name: 'endDate', required: false, type: Date })
  async getWarehouseReport(
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return this.analyticsService.getWarehouseReport(
      startDate ? new Date(startDate) : undefined,
      endDate ? new Date(endDate) : undefined,
    );
  }

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('purchase-forecast')
  @ApiOperation({ summary: 'Прогноз закупок' })
  async getPurchaseForecast() {
    return this.analyticsService.getPurchaseForecast();
  }

  @RequirePermissions(Permission.REPORT_VIEW)
  @Get('dish-costs')
  @ApiOperation({ summary: 'Себестоимость блюд' })
  async getDishCosts() {
    return this.analyticsService.getDishCosts();
  }
}