import { Controller, Post, Body, Headers, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBody } from '@nestjs/swagger';
import { VkIntegrationService } from './vk-integration.service';
import { Public } from '../../common/decorators/public.decorator';

@ApiTags('vk-integration')
@Controller('vk-integration')
export class VkIntegrationController {
  constructor(private vkIntegrationService: VkIntegrationService) {}

  @Public()
  @Post('webhook')
  @ApiOperation({ summary: 'Webhook для получения событий от VK Callback API' })
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        type: { type: 'string' },
        object: { type: 'object' },
        group_id: { type: 'number' },
      },
    },
  })
  async handleWebhook(@Body() body: any) {
    // Обработка webhook от VK Callback API
    if (body.type === 'message_new') {
      const message = body.object.message;
      return await this.vkIntegrationService.handleMessage(
        message.from_id,
        message.text,
        message.payload ? JSON.parse(message.payload) : null,
      );
    }

    // Подтверждение сервера для Callback API
    if (body.type === 'confirmation') {
      // Возвращаем строку подтверждения из настроек
      return process.env.VK_CONFIRMATION_STRING || 'ok';
    }

    return 'ok';
  }

  @Public()
  @Post('test')
  @ApiOperation({ summary: 'Тестовый endpoint для отправки сообщения' })
  async testMessage(@Body() body: { userId: number; message: string }) {
    return await this.vkIntegrationService.sendMessage(body.userId, body.message);
  }
}
