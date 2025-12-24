import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  /**
   * Найти или создать клиента по номеру телефона
   */
  async findOrCreateByPhone(phone: string): Promise<any> {
    // Очищаем номер телефона
    const cleanPhone = this.cleanPhoneNumber(phone);

    let user = await this.prisma.user.findUnique({
      where: { phone: cleanPhone },
    });

    if (!user) {
      // Создаем нового клиента
      user = await this.prisma.user.create({
        data: {
          phone: cleanPhone,
          role: 'CUSTOMER',
          isPhoneVerified: false,
        },
      });
    }

    return {
      id: user.id,
      phone: user.phone,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      bonusPoints: user.bonusPoints,
    };
  }

  /**
   * Обновить данные клиента
   */
  async updateCustomer(userId: string, data: {
    firstName?: string;
    lastName?: string;
    email?: string;
  }) {
    return this.prisma.user.update({
      where: { id: userId },
      data,
    });
  }

  private cleanPhoneNumber(phone: string): string {
    // Убираем все нецифровые символы, кроме +
    let cleaned = phone.replace(/[^\d+]/g, '');
    
    // Если начинается с 8, заменяем на +7
    if (cleaned.startsWith('8')) {
      cleaned = '+7' + cleaned.substring(1);
    }
    
    // Если начинается с 7 без +, добавляем +
    if (cleaned.startsWith('7') && !cleaned.startsWith('+7')) {
      cleaned = '+7' + cleaned.substring(1);
    }
    
    return cleaned;
  }
}
