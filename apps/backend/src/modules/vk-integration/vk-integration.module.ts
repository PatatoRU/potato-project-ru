import { Module } from '@nestjs/common';
import { VkIntegrationController } from './vk-integration.controller';
import { VkIntegrationService } from './vk-integration.service';
import { OrdersModule } from '../orders/orders.module';
import { UsersModule } from '../users/users.module';
import { MenuModule } from '../menu/menu.module';

@Module({
  imports: [OrdersModule, UsersModule, MenuModule],
  controllers: [VkIntegrationController],
  providers: [VkIntegrationService],
  exports: [VkIntegrationService],
})
export class VkIntegrationModule {}
