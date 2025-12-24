import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { VKAuthDto } from './dto/vk-auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private prisma: any,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (user && user.password && (await bcrypt.compare(password, user.password))) {
      const { password: _, ...result } = user;
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Неверный email или пароль');
    }

    const payload = { email: user.email, sub: user.id, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
    };
  }

  async register(registerDto: RegisterDto) {
    const hashedPassword = await bcrypt.hash(registerDto.password, 10);
    
    const user = await this.prisma.user.create({
      data: {
        email: registerDto.email,
        password: hashedPassword,
        firstName: registerDto.firstName,
        lastName: registerDto.lastName,
        phone: registerDto.phone,
      },
    });

    const { password: _, ...result } = user;
    return result;
  }

  async vkAuth(vkAuthDto: VKAuthDto) {
    // Ищем пользователя по VK ID
    let user = await this.prisma.user.findUnique({
      where: { vkId: vkAuthDto.vkId },
    });

    if (user) {
      // Обновляем токен и данные
      user = await this.prisma.user.update({
        where: { id: user.id },
        data: {
          vkAccessToken: vkAuthDto.accessToken,
          firstName: vkAuthDto.firstName || user.firstName,
          lastName: vkAuthDto.lastName || user.lastName,
          avatar: vkAuthDto.avatar || user.avatar,
        },
      });
    } else {
      // Создаем нового пользователя
      user = await this.prisma.user.create({
        data: {
          vkId: vkAuthDto.vkId,
          vkAccessToken: vkAuthDto.accessToken,
          email: vkAuthDto.email,
          firstName: vkAuthDto.firstName,
          lastName: vkAuthDto.lastName,
          avatar: vkAuthDto.avatar,
          role: 'CUSTOMER',
          isEmailVerified: !!vkAuthDto.email,
        },
      });
    }

    const payload = { 
      email: user.email || user.vkId || '', 
      sub: user.id, 
      role: user.role 
    };
    return {
      access_token: this.jwtService.sign(payload),
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        avatar: user.avatar,
        role: user.role,
        bonusPoints: user.bonusPoints,
      },
    };
  }
}
