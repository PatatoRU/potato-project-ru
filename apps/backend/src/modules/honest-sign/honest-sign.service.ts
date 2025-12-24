import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface MarkingCodeValidation {
  cis: string; // Код идентификации
  gtin: string;
  serial: string;
  status: 'VALID' | 'INVALID' | 'USED';
  productId?: string;
}

@Injectable()
export class HonestSignService {
  private readonly logger = new Logger(HonestSignService.name);
  private readonly apiUrl = 'https://api.crpt.ru';
  private readonly apiKey: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.apiKey = this.configService.get<string>('HONEST_SIGN_API_KEY') || '';
  }

  /**
   * Проверка кода маркировки через API Честного знака
   */
  async validateMarkingCode(cis: string): Promise<MarkingCodeValidation> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.apiUrl}/api/v3/marking/codes/check`,
          {
            codes: [cis],
          },
          {
            headers: {
              Authorization: `Bearer ${this.apiKey}`,
            },
          },
        ),
      );

      const result = response.data.result[0];
      return {
        cis,
        gtin: result.gtin,
        serial: result.serial,
        status: result.status === 'ok' ? 'VALID' : 'INVALID',
      };
    } catch (error) {
      this.logger.error('Ошибка проверки кода маркировки', error);
      return {
        cis,
        gtin: '',
        serial: '',
        status: 'INVALID',
      };
    }
  }

  /**
   * Отправка информации о продаже маркированного товара
   */
  async reportSale(
    cis: string,
    orderId: string,
    saleDate: Date,
  ): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(
          `${this.apiUrl}/api/v3/marking/codes/sale`,
          {
            cis,
            orderId,
            saleDate: saleDate.toISOString(),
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
      this.logger.error('Ошибка отправки продажи маркированного товара', error);
      return false;
    }
  }

  /**
   * Получение информации о товаре по коду маркировки
   */
  async getProductInfo(cis: string): Promise<any> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.apiUrl}/api/v3/marking/codes/${cis}/info`, {
          headers: {
            Authorization: `Bearer ${this.apiKey}`,
          },
        }),
      );

      return response.data;
    } catch (error) {
      this.logger.error('Ошибка получения информации о товаре', error);
      return null;
    }
  }
}
