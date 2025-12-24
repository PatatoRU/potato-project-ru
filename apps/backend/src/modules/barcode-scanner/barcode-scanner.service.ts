import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { BarcodeScannerGateway } from './barcode-scanner.module';

export interface ScannedProduct {
  productId: string;
  barcode: string;
  name: string;
  price: number;
  quantity?: number;
}

@Injectable()
export class BarcodeScannerService {
  constructor(
    private prisma: PrismaService,
    private gateway: BarcodeScannerGateway,
  ) {}

  /**
   * Обработка отсканированного штрих-кода
   */
  async processBarcode(barcode: string): Promise<ScannedProduct | null> {
    // Поиск товара по штрих-коду
    // В реальности нужно добавить поле barcode в модель Product
    // Пока используем поиск по названию или slug как заглушку
    const product = await this.prisma.product.findFirst({
      where: {
        isAvailable: true,
        // TODO: Добавить поле barcode в схему Product
      },
    });

    if (!product) {
      // Отправляем событие о неудачном сканировании
      return null;
    }

    // Отправляем событие через WebSocket
    this.gateway.handleScan(barcode);

    return {
      productId: product.id,
      barcode,
      name: product.name,
      price: Number(product.price),
    };
  }

  /**
   * Обработка QR-кода маркировки (Честный знак)
   */
  async processMarkingCode(qrCode: string): Promise<{
    valid: boolean;
    productId?: string;
    markingCode?: string;
    dataMatrix?: string;
  }> {
    // Парсинг QR-кода маркировки
    // Формат: 01{GTIN}21{SERIAL}2403{CIS}91{KEY}92{SIGN}
    try {
      const parsed = this.parseMarkingQR(qrCode);
      
      // Проверка через API Честного знака
      const isValid = await this.validateMarkingCode(parsed.cis);
      
      if (isValid) {
        // Поиск товара по GTIN
        const product = await this.findProductByGTIN(parsed.gtin);
        
        return {
          valid: true,
          productId: product?.id,
          markingCode: parsed.cis,
          dataMatrix: qrCode,
        };
      }

      return { valid: false };
    } catch (error) {
      return { valid: false };
    }
  }

  private parseMarkingQR(qrCode: string): {
    gtin: string;
    serial: string;
    cis: string;
    key?: string;
    sign?: string;
  } {
    // Упрощенный парсинг Data Matrix кода
    const gtinMatch = qrCode.match(/01(\d{14})/);
    const serialMatch = qrCode.match(/21(.+?)2403/);
    const cisMatch = qrCode.match(/2403(.+?)(?:91|92|$)/);

    return {
      gtin: gtinMatch ? gtinMatch[1] : '',
      serial: serialMatch ? serialMatch[1] : '',
      cis: cisMatch ? cisMatch[1] : '',
    };
  }

  private async validateMarkingCode(cis: string): Promise<boolean> {
    // Интеграция с API Честного знака
    // В реальности нужно использовать официальный API
    // https://api.crpt.ru/
    return true; // Заглушка
  }

  private async findProductByGTIN(gtin: string) {
    // Поиск товара по GTIN
    // Нужно добавить поле gtin в модель Product
    return null;
  }
}
