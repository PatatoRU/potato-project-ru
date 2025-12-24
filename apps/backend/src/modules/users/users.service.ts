import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

export interface CreateUserDto {
  email?: string;
  phone?: string;
  password?: string;
  firstName?: string;
  lastName?: string;
  vkId?: string;
  telegramId?: string;
}

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async create(createUserDto: CreateUserDto) {
    // Проверка на существующего пользователя
    if (createUserDto.email) {
      const existingUser = await this.prisma.user.findUnique({
        where: { email: createUserDto.email },
      });
      if (existingUser) {
        throw new ConflictException('User with this email already exists');
      }
    }

    if (createUserDto.phone) {
      const existingUser = await this.prisma.user.findUnique({
        where: { phone: createUserDto.phone },
      });
      if (existingUser) {
        throw new ConflictException('User with this phone already exists');
      }
    }

    if (createUserDto.vkId) {
      const existingUser = await this.prisma.user.findUnique({
        where: { vkId: createUserDto.vkId },
      });
      if (existingUser) {
        return existingUser; // Возвращаем существующего пользователя
      }
    }

    if (createUserDto.telegramId) {
      const existingUser = await this.prisma.user.findUnique({
        where: { telegramId: createUserDto.telegramId },
      });
      if (existingUser) {
        return existingUser; // Возвращаем существующего пользователя
      }
    }

    // Хэширование пароля
    let hashedPassword: string | undefined;
    if (createUserDto.password) {
      hashedPassword = await bcrypt.hash(createUserDto.password, 10);
    }

    return this.prisma.user.create({
      data: {
        email: createUserDto.email,
        phone: createUserDto.phone,
        password: hashedPassword,
        firstName: createUserDto.firstName,
        lastName: createUserDto.lastName,
        vkId: createUserDto.vkId,
        telegramId: createUserDto.telegramId,
      },
    });
  }

  async findAll() {
    return this.prisma.user.findMany({
      where: { isActive: true },
      select: {
        id: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        role: true,
        bonusPoints: true,
        createdAt: true,
      },
    });
  }

  async findOne(id: string) {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        phone: true,
        firstName: true,
        lastName: true,
        role: true,
        bonusPoints: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    return user;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }

  async findByPhone(phone: string) {
    return this.prisma.user.findUnique({
      where: { phone },
    });
  }

  async findByVkId(vkId: string) {
    return this.prisma.user.findUnique({
      where: { vkId },
    });
  }

  async findByTelegramId(telegramId: string) {
    return this.prisma.user.findUnique({
      where: { telegramId },
    });
  }

  async update(id: string, updateData: Partial<CreateUserDto>) {
    return this.prisma.user.update({
      where: { id },
      data: updateData,
    });
  }

  async remove(id: string) {
    return this.prisma.user.update({
      where: { id },
      data: { isActive: false },
    });
  }
}