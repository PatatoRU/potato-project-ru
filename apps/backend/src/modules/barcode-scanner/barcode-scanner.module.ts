import { Module } from '@nestjs/common';
import { BarcodeScannerService } from './barcode-scanner.service';
import { BarcodeScannerController } from './barcode-scanner.controller';
import { WebSocketGateway, WebSocketServer, SubscribeMessage } from '@nestjs/websockets';
import { Server } from 'socket.io';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
  namespace: '/barcode-scanner',
})
export class BarcodeScannerGateway {
  @WebSocketServer()
  server: Server;

  handleConnection(client: any) {
    console.log('Barcode scanner connected:', client.id);
  }

  handleDisconnect(client: any) {
    console.log('Barcode scanner disconnected:', client.id);
  }

  @SubscribeMessage('scan')
  handleScan(client: any, data: { barcode: string }) {
    this.server.emit('barcode-scanned', { barcode: data.barcode, timestamp: new Date() });
  }
}

@Module({
  controllers: [BarcodeScannerController],
  providers: [BarcodeScannerService, BarcodeScannerGateway],
  exports: [BarcodeScannerService],
})
export class BarcodeScannerModule {}