import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';
import { KitchenService } from './kitchen.service';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/kitchen',
})
export class KitchenGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(KitchenGateway.name);

  constructor(private kitchenService: KitchenService) {}

  handleConnection(client: Socket) {
    this.logger.log(`Kitchen client connected: ${client.id}`);
    // Отправляем текущие активные заказы
    this.sendActiveOrders(client);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Kitchen client disconnected: ${client.id}`);
  }

  /**
   * Отправить активные заказы клиенту
   */
  private async sendActiveOrders(client: Socket) {
    const orders = await this.kitchenService.getActiveOrders();
    client.emit('orders-updated', orders);
  }

  /**
   * Обновление статуса заказа из кухни
   */
  @SubscribeMessage('update-order-status')
  async handleUpdateOrderStatus(
    @ConnectedSocket() client: Socket,
    @MessageBody() data: { orderId: string; status: string },
  ) {
    try {
      const order = await this.kitchenService.updateOrderStatus(data.orderId, data.status);
      
      // Отправляем обновление всем подключенным клиентам
      this.server.emit('order-status-updated', order);
      
      // Уведомляем кассира/официанта через отдельный namespace
      this.server.emit('order-notification', {
        orderId: order.id,
        orderNumber: order.orderNumber,
        status: order.status,
        message: `Заказ #${order.orderNumber} - статус: ${order.status}`,
      });

      return { success: true, order };
    } catch (error) {
      this.logger.error('Error updating order status', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Уведомить всех о новом заказе
   */
  notifyNewOrder(order: any) {
    this.server.emit('new-order', order);
    this.logger.log(`New order notified: ${order.orderNumber}`);
  }

  /**
   * Отправить обновление заказов всем подключенным
   */
  async broadcastOrdersUpdate() {
    const orders = await this.kitchenService.getActiveOrders();
    this.server.emit('orders-updated', orders);
  }
}
