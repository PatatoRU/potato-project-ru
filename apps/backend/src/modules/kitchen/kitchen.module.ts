import { Module, forwardRef, OnModuleInit } from '@nestjs/common';
import { KitchenGateway } from './kitchen.gateway';
import { KitchenService } from './kitchen.service';
import { KitchenController } from './kitchen.controller';
import { OrdersModule } from '../orders/orders.module';
import { OrdersService } from '../orders/orders.service';

@Module({
  imports: [forwardRef(() => OrdersModule)],
  controllers: [KitchenController],
  providers: [KitchenGateway, KitchenService],
  exports: [KitchenService, KitchenGateway],
})
export class KitchenModule implements OnModuleInit {
  constructor(
    private kitchenGateway: KitchenGateway,
    private ordersService: OrdersService,
  ) {}

  onModuleInit() {
    // Устанавливаем gateway в OrdersService для уведомлений
    this.ordersService.setKitchenGateway(this.kitchenGateway);
  }
}
