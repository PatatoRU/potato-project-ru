import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class EmployeesService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  /**
   * Авторизация по PIN-коду
   */
  async loginByPin(pin: string): Promise<{ access_token: string; user: any }> {
    // Ищем пользователя с ролью сотрудника и PIN-кодом
    // Предполагаем, что PIN хранится как хеш пароля
    const employees = await this.prisma.user.findMany({
      where: {
        role: {
          in: ['MANAGER', 'CHEF', 'ADMIN'],
        },
        isActive: true,
      },
    });

    for (const employee of employees) {
      // В реальности нужно хранить PIN отдельно или использовать специальную таблицу
      // Здесь упрощенная версия - проверяем хеш пароля
      // Для production нужна отдельная таблица Employee с полем pin
      if (employee.password && (await bcrypt.compare(pin, employee.password))) {
        const payload = {
          email: employee.email || employee.id,
          sub: employee.id,
          role: employee.role,
        };

        return {
          access_token: this.jwtService.sign(payload),
          user: {
            id: employee.id,
            email: employee.email,
            firstName: employee.firstName,
            lastName: employee.lastName,
            role: employee.role,
          },
        };
      }
    }

    throw new UnauthorizedException('Неверный PIN-код');
  }

  /**
   * Создание нового сотрудника с PIN-кодом
   */
  async createEmployee(data: {
    email: string;
    firstName?: string;
    lastName?: string;
    role: 'MANAGER' | 'CHEF';
    pin: string;
  }) {
    const hashedPin = await bcrypt.hash(data.pin, 10);

    return this.prisma.user.create({
      data: {
        email: data.email,
        password: hashedPin, // В production нужна отдельная таблица для PIN
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
      },
    });
  }

  /**
   * Изменение PIN-кода
   */
  async changePin(userId: string, oldPin: string, newPin: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user || !user.password) {
      throw new UnauthorizedException('Пользователь не найден');
    }

    if (!(await bcrypt.compare(oldPin, user.password))) {
      throw new UnauthorizedException('Неверный старый PIN-код');
    }

    const hashedNewPin = await bcrypt.hash(newPin, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPin },
    });

    return true;
  }
}
