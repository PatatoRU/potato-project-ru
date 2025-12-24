import { Controller, Post, Body, Headers, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { TelegramService } from './telegram.service';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('telegram')
@Controller('telegram')
export class TelegramController {
  constructor(private telegramService: TelegramService) {}

  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Webhook для получения обновлений от Telegram' })
  async handleWebhook(@Body() body: any) {
    // Webhook обрабатывается через Telegraf напрямую
    // Этот endpoint может использоваться для дополнительной обработки
    return { ok: true };
  }
}
