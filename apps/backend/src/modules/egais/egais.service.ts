import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface EgaisProduct {
  alcCode: string; // Акцизная марка
  productVCode: string; // Код вида продукции
  name: string;
  volume: number;
  strength: number;
}

@Injectable()
export class EgaisService {
  private readonly logger = new Logger(EgaisService.name);
  private readonly apiUrl = 'https://service.egais.ru';
  private readonly inn: string;
  private readonly apiKey: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.inn = this.configService.get<string>('EGAIS_INN') || '';
    this.apiKey = this.configService.get<string>('EGAIS_API_KEY') || '';
  }

  /**
   * Проверка акцизной марки через ЕГАИС
   */
  async validateMark(alcCode: string): Promise<{
    valid: boolean;
    product?: EgaisProduct;
  }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.apiUrl}/api/mark/check`,
          {
            alcCode,
            inn: this.inn,
          },
          {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
            },
          },
        ),
      );

      return {
        valid: response.data.valid,
        product: response.data.product,
      };
    } catch (error) {
      this.logger.error('Ошибка проверки акцизной марки', error);
      return { valid: false };
    }
  }

  /**
   * Отправка информации о продаже алкоголя
   */
  async reportSale(
    alcCode: string,
    orderId: string,
    saleDate: Date,
  ): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.apiUrl}/api/sale/report`,
          {
            alcCode,
            orderId,
            saleDate: saleDate.toISOString(),
            inn: this.inn,
          },
          {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
            },
          },
        ),
      );

      return response.data.success;
    } catch (error) {
      this.logger.error('Ошибка отправки продажи алкоголя', error);
      return false;
    }
  }

  /**
   * Получение остатков алкоголя в ЕГАИС
   */
  async getRemains(): Promise<EgaisProduct[]> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/api/remains`, {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
          params: {
            inn: this.inn,
          },
        }),
      );

      return response.data.remains;
    } catch (error) {
      this.logger.error('Ошибка получения остатков ЕГАИС', error);
      return [];
    }
  }
}
