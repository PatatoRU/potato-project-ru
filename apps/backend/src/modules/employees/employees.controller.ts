import { Controller, Post, Body, Patch, Request, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { EmployeesService } from './employees.service';
import { Public } from '../../common/decorators/public.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('employees')
@Controller('employees')
export class EmployeesController {
  constructor(private employeesService: EmployeesService) {}

  @Public()
  @Post('login/pin')
  @ApiOperation({ summary: 'Авторизация по PIN-коду' })
  async loginByPin(@Body('pin') pin: string) {
    return this.employeesService.loginByPin(pin);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Post('create')
  @ApiOperation({ summary: 'Создать нового сотрудника' })
  async createEmployee(@Body() data: { email: string; firstName?: string; lastName?: string; role: string; pin: string }) {
    return this.employeesService.createEmployee(data as any);
  }

  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Patch('pin/change')
  @ApiOperation({ summary: 'Изменить PIN-код' })
  async changePin(
    @Request() req: any,
    @Body('oldPin') oldPin: string,
    @Body('newPin') newPin: string,
  ) {
    return this.employeesService.changePin(req.user.userId, oldPin, newPin);
  }
}
