import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';

export interface FiscalReceiptItem {
  name: string;
  quantity: number;
  price: number;
  tax: 'VAT20' | 'VAT10' | 'VAT0' | 'NONE';
  paymentMethod: 'CARD' | 'CASH';
  markingCode?: string;
}

export interface FiscalReceipt {
  items: FiscalReceiptItem[];
  total: number;
  paymentMethod: 'CARD' | 'CASH';
  customerPhone?: string;
  customerEmail?: string;
  bonusesUsed?: number;
  discount?: number;
}

@Injectable()
export class FiscalService {
  private readonly logger = new Logger(FiscalService.name);
  private readonly fiscalUrl: string;
  private readonly fiscalPort: number;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.fiscalUrl = this.configService.get<string>('FISCAL_URL') || 'http://localhost:5555';
    this.fiscalPort = this.configService.get<number>('FISCAL_PORT') || 5555;
  }

  /**
   * Register receipt on fiscal registrar
   */
  async printReceipt(receipt: FiscalReceipt): Promise<{ success: boolean; fn: string; fd: string; fpd: string }> {
    try {
      // Integration with ATOL (example)
      // In reality, need to use ATOL SDK or Shtrih-M
      const response = await firstValueFrom(
        this.httpService.post(`${this.fiscalUrl}/api/v2/document`, {
          type: 'sale',
          items: receipt.items.map((item) => ({
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            tax: item.tax,
            markingCode: item.markingCode,
          })),
          total: receipt.total,
          paymentMethod: receipt.paymentMethod,
          customerPhone: receipt.customerPhone,
          customerEmail: receipt.customerEmail,
        })),
      );

      return {
        success: true,
        fn: response.data.fn, // FN number
        fd: response.data.fd, // Fiscal document number
        fpd: response.data.fpd, // Fiscal document sign
      };
  } catch (error) {
      this.logger.error('Error printing receipt', error);
      throw error;
    }
  }

  /**
   * Open shift
   */
  async openShift(operatorName: string): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.fiscalUrl}/api/v2/shift/open`, {
          operator: operatorName,
        }),
      );
      return response.data.success;
    } catch (error) {
      this.logger.error('Error opening shift', error);
      throw error;
    }
  }

  /**
   * Close shift
   */
  async closeShift(): Promise<{ success: boolean; report: any }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.fiscalUrl}/api/v2/shift/close`),
      );
      return {
        success: response.data.success,
        report: response.data.report,
      };
    } catch (error) {
      this.logger.error('Error closing shift', error);
      throw error;
    }
  }

  /**
   * X-report
   */
  async printXReport(): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.fiscalUrl}/api/v2/report/x`),
      );
      return response.data.success;
    } catch (error) {
      this.logger.error('Error printing X-report', error);
      throw error;
    }
  }

  /**
   * Z-report
   */
  async printZReport(): Promise<{ success: boolean; report: any }> {
    try {
      const response = await firstValueFrom(
        this.httpService.post(`${this.fiscalUrl}/api/v2/report/z`),
      );
      return {
        success: response.data.success,
        report: response.data.report,
      };
    } catch (error) {
      this.logger.error('Error printing Z-report', error);
      throw error;
    }
  }

  /**
   * Check fiscal registrar status
   */
  async getStatus(): Promise<{ online: boolean; shiftOpen: boolean; receiptNumber: number; shiftNumber: number }> {
    try {
      const response = await firstValueFrom(
        this.httpService.get(`${this.fiscalUrl}/api/v2/status`),
      );
      return response.data;
    } catch (error) {
      this.logger.error('Error getting FR status', error);
      return {
        online: false,
        shiftOpen: false,
        receiptNumber: 0,
        shiftNumber: 0,
      };
    }
  }
}
