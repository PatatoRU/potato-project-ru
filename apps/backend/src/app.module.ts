import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { MenuModule } from './modules/menu/menu.module';
import { OrdersModule } from './modules/orders/orders.module';
import { CartModule } from './modules/cart/cart.module';
import { CouriersModule } from './modules/couriers/couriers.module';
import { AnalyticsModule } from './modules/analytics/analytics.module';
import { FiscalModule } from './modules/fiscal/fiscal.module';
import { BarcodeScannerModule } from './modules/barcode-scanner/barcode-scanner.module';
import { HonestSignModule } from './modules/honest-sign/honest-sign.module';
import { EgaisModule } from './modules/egais/egais.module';
import { WarehouseModule } from './modules/warehouse/warehouse.module';
import { EmployeesModule } from './modules/employees/employees.module';
import { AccountingModule } from './modules/accounting/accounting.module';
import { PromotionsModule } from './modules/promotions/promotions.module';
import { CustomersModule } from './modules/customers/customers.module';
import { PermissionsModule } from './modules/permissions/permissions.module';
import { RecipesModule } from './modules/recipes/recipes.module';
import { PricingModule } from './modules/pricing/pricing.module';
import { MenuVisibilityModule } from './modules/menu-visibility/menu-visibility.module';
import { KitchenModule } from './modules/kitchen/kitchen.module';
import { VkIntegrationModule } from './modules/vk-integration/vk-integration.module';
import { TelegramModule } from './modules/telegram/telegram.module';
import { NotificationsModule } from './modules/notifications/notifications.module';
import { IntegrationSettingsModule } from './modules/integration-settings/integration-settings.module';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { AppController } from './app.controller';

@Module({
  controllers: [AppController],
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    EventEmitterModule.forRoot(),
    ThrottlerModule.forRoot([
      {
        ttl: 60000, // 1 минута
        limit: 100, // 100 запросов
      },
    ]),
    PrismaModule,
    AuthModule,
    UsersModule,
    MenuModule,
    OrdersModule,
    CartModule,
    CouriersModule,
    AnalyticsModule,
    FiscalModule,
    BarcodeScannerModule,
    HonestSignModule,
    EgaisModule,
    WarehouseModule,
    EmployeesModule,
    AccountingModule,
    PromotionsModule,
    CustomersModule,
    PermissionsModule,
    RecipesModule,
    PricingModule,
    MenuVisibilityModule,
    KitchenModule,
    VkIntegrationModule,
    TelegramModule,
    NotificationsModule,
    IntegrationSettingsModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}