import { Controller, Get, Post, Body, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IntegrationSettingsService, IntegrationSettingsDto } from './integration-settings.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { PermissionsGuard } from '../../common/guards/permissions.guard';
import { RequirePermissions } from '../../common/decorators/permissions.decorator';
import { Permission } from '../permissions/permissions.service';

@ApiTags('integration-settings')
@Controller('integration-settings')
@UseGuards(JwtAuthGuard, PermissionsGuard)
@ApiBearerAuth()
export class IntegrationSettingsController {
  constructor(private integrationSettingsService: IntegrationSettingsService) {}

  @RequirePermissions(Permission.SETTINGS_VIEW)
  @Get()
  @ApiOperation({ summary: 'Получить настройки интеграций' })
  async getSettings() {
    return this.integrationSettingsService.getSettings();
  }

  @RequirePermissions(Permission.SETTINGS_EDIT)
  @Post()
  @ApiOperation({ summary: 'Обновить настройки интеграций' })
  async updateSettings(@Body() settings: IntegrationSettingsDto) {
    return this.integrationSettingsService.updateSettings(settings);
  }

  @RequirePermissions(Permission.SETTINGS_VIEW)
  @Get('status')
  @ApiOperation({ summary: 'Проверить статус интеграций' })
  async checkStatus() {
    return this.integrationSettingsService.checkIntegrationsStatus();
  }
}
