import { Injectable, Logger } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';

@Injectable()
export class SoundNotificationService {
  private readonly logger = new Logger(SoundNotificationService.name);

  constructor(private eventEmitter: EventEmitter2) {}

  /**
   * Воспроизвести звук нового заказа
   */
  async playNewOrderSound() {
    // В реальности здесь можно использовать WebSocket для отправки события на frontend
    // Или использовать Server-Sent Events
    this.logger.log('New order sound notification - should be handled by frontend WebSocket');
  }

  /**
   * Воспроизвести звук готового заказа
   */
  async playOrderReadySound() {
    this.eventEmitter.emit('sound.play', {
      type: 'order-ready',
      sound: 'order_ready.mp3',
    });

    this.logger.log('Order ready sound notification sent');
  }

  /**
   * Воспроизвести звук отмены заказа
   */
  async playOrderCancelledSound() {
    this.eventEmitter.emit('sound.play', {
      type: 'order-cancelled',
      sound: 'order_cancelled.mp3',
    });

    this.logger.log('Order cancelled sound notification sent');
  }
}
